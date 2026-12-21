<script setup lang="ts">
import type { ListboxChangeEvent, ListboxOptionDblClickEvent } from 'diatonicvue/listbox'
import type { ComputedRef, PropType, Ref } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import AngleDoubleDownIcon from '@diatonicvue/icons/angledoubledown'
import AngleDoubleLeftIcon from '@diatonicvue/icons/angledoubleleft'
import AngleDoubleRightIcon from '@diatonicvue/icons/angledoubleright'
import AngleDoubleUpIcon from '@diatonicvue/icons/angledoubleup'
import AngleDownIcon from '@diatonicvue/icons/angledown'
import AngleLeftIcon from '@diatonicvue/icons/angleleft'
import AngleRightIcon from '@diatonicvue/icons/angleright'
import AngleUpIcon from '@diatonicvue/icons/angleup'
import { find, scrollInView, setAttribute } from 'diatonicuix/utils/dom'
import { findIndexInList, isEmpty } from 'diatonicuix/utils/object'
import Button from 'diatonicvue/button'
import Listbox from 'diatonicvue/listbox'
import PickListStyle from 'diatonicvue/picklist/style'
import { computed, onBeforeUnmount, onMounted, onUpdated, provide, reactive, ref, toRaw, unref, watch } from 'vue'

// NB: the original's `directives: { ripple: Ripple }` registration is dropped —
// `v-ripple` is used NOWHERE in the template (9a dead-import rule; OrderList/
// Carousel precedent).

// NB: transfer-button icon bindings use component references (AngleRightIcon
// etc.), NOT the original's string `:is="'AngleRight'"` form — resolveAsset
// cannot resolve script-setup component names from raw strings (Paginator
// rule). The template refs were renamed sourceList/targetList →
// sourceListBox/targetListBox (setupState collision — see NB below).

defineOptions({
  name: 'PickList',
  inheritAttrs: false,
})

// Props verbatim from BasePickList.vue (<script setup> has no props
// inheritance).
const props = defineProps({
  ...baseComponentProps,
  modelValue: {
    type: Array as PropType<unknown[][]>,
    default: () => [[], []],
  },
  selection: {
    type: Array as PropType<unknown[][]>,
    default: () => [[], []],
  },
  dataKey: {
    type: String,
    default: null,
  },
  listStyle: {
    type: null,
    default: null,
  },
  metaKeySelection: {
    type: Boolean,
    default: false,
  },
  autoOptionFocus: {
    type: Boolean,
    default: true,
  },
  focusOnHover: {
    type: Boolean,
    default: true,
  },
  responsive: {
    type: Boolean,
    default: true,
  },
  breakpoint: {
    type: String,
    default: '960px',
  },
  striped: {
    type: Boolean,
    default: false,
  },
  scrollHeight: {
    type: String,
    default: '14rem',
  },
  showSourceControls: {
    type: Boolean,
    default: true,
  },
  showTargetControls: {
    type: Boolean,
    default: true,
  },
  buttonProps: {
    type: Object,
    default() {
      return { severity: 'secondary' }
    },
  },
  moveUpButtonProps: {
    type: null,
    default: null,
  },
  moveTopButtonProps: {
    type: null,
    default: null,
  },
  moveDownButtonProps: {
    type: null,
    default: null,
  },
  moveBottomButtonProps: {
    type: null,
    default: null,
  },
  moveToTargetProps: {
    type: null,
    default: null,
  },
  moveAllToTargetProps: {
    type: null,
    default: null,
  },
  moveToSourceProps: {
    type: null,
    default: null,
  },
  moveAllToSourceProps: {
    type: null,
    default: null,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits([
  'update:modelValue',
  'reorder',
  'update:selection',
  'selection-change',
  'move-to-target',
  'move-to-source',
  'move-all-to-target',
  'move-all-to-source',
  'focus',
  'blur',
])

// The original's mutable non-reactive instance fields (root-level custom
// options) → closure lets (exact Options semantics: no reactivity, persist
// across renders). NB: NONE of them carry an initializer — component-level
// custom options are NOT seeded onto the instance (first read `undefined`,
// the declared `null`/`false` values are dead; FileUpload `duplicateIEEvent`
// precedent). Every read path is a truthiness check or follows a write, so
// undefined-vs-null is unobservable; the writes land on ctx in the original.
// `focusedOptionIndex` was UNDECLARED in the original entirely (the write
// lands on ctx) → closure let, no initializer (Image `previewClick` precedent).
let reorderDirection: 'bottom' | 'down' | 'top' | 'up' | null | undefined
let styleElement: HTMLStyleElement | null | undefined
let media: MediaQueryList | null | undefined
let mediaChangeListener: ((event: MediaQueryListEvent) => void) | null | undefined
let itemTouched: boolean | undefined
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- write-only member (the original's onItemClick write lands on ctx and is never read — parity mirror)
let focusedOptionIndex: string | null

// Mirrors the original's `data()` state. Top-level refs so VTU's setData
// (`__isScriptSetup` → setupState merge) can write them.
const d_selection = ref<unknown[][]>(props.selection)
const viewChanged = ref(false)

// The reactive mirror backs the `$params.state` / `$data` channel for PT
// callbacks. NB: the PickListState d.ts `id` field is stale — the original's
// `$data` only ever held d_selection + viewChanged (OrderListState NB
// precedent).
const state = reactive({ d_selection, viewChanged })

// Template refs for the Listboxes (the original's `$refs.sourceList.$el` /
// `$refs.targetList.$el`). RENAMED from sourceList/targetList: a string ref
// whose name collides with a setup binding is routed into setupState
// (canSetSetupRef — runtime-core setRef), so the computed sourceList/
// targetList would take the write (silently fails, value unchanged —
// empirically verified on 3.5.47) and the dedicated ref would never bind.
const sourceListBox = ref<{ $el: HTMLElement } | null>(null)
const targetListBox = ref<{ $el: HTMLElement } | null>(null)

// Spec-read members surfaced through the facade (PickList spec reads
// sourceList/targetList + calls onItemDblClick/moveUp/moveAllToTarget via
// wrapper.vm); filled after their definitions (OrderList/TabView precedent).
const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { style: PickListStyle, exposed, state })

const { $id } = base

// Provide $pcPickList and $parentInstance (mirroring BasePickList's provide
// topology) so child components and legacy $parentInstance consumers see this
// instance.
provide('$pcPickList', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const idSource = computed(() => `${$id.value}_source`)
const idTarget = computed(() => `${$id.value}_target`)
const sourceList = computed(() => {
  return props.modelValue && props.modelValue[0]
    ? props.modelValue[0]
    : undefined
})
const targetList = computed(() => {
  return props.modelValue && props.modelValue[1]
    ? props.modelValue[1]
    : undefined
})

// Dynamic-lookup maps mirroring the original's `this.$refs[listType]`
// (onItemClick) and `this[list]` (moveAllDisabled) reads — the keys are the
// original's $refs names / computed names ('sourceList' | 'targetList').
const refLookup: Record<string, Ref<{ $el: HTMLElement } | null>> = { sourceList: sourceListBox, targetList: targetListBox }
const listLookup: Record<string, ComputedRef<unknown[] | undefined>> = { sourceList, targetList }
const moveUpAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.moveUp : undefined)
const moveTopAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.moveTop : undefined)
const moveDownAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.moveDown : undefined)
const moveBottomAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.moveBottom : undefined)
const moveToTargetAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.moveToTarget : undefined)
const moveAllToTargetAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.moveAllToTarget : undefined)
const moveToSourceAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.moveToSource : undefined)
const moveAllToSourceAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.moveAllToSource : undefined)

watch(() => props.selection, (newValue: unknown[][]) => {
  d_selection.value = newValue
})
watch(() => props.breakpoint, () => {
  destroyMedia()
  initMedia()
})

onUpdated(() => {
  if (reorderDirection) {
    updateListScroll(sourceListBox.value!.$el)
    updateListScroll(targetListBox.value!.$el)
    reorderDirection = null
  }
})

onBeforeUnmount(() => {
  destroyStyle()
  destroyMedia()
})

onMounted(() => {
  if (props.responsive) {
    createStyle()
    initMedia()
  }
})

// NB: the event parameter is polymorphic — a MouseEvent from the template
// button clicks, the { event: Event } wrapper onItemDblClick builds (the
// upstream double-wrap), or params.event from onChangeSelection (see the NB
// there); it only flows into the unconstrained selection-change payload.
function updateSelection(event: Event | { event: Event } | undefined) {
  emit('update:selection', d_selection.value)
  emit('selection-change', {
    originalEvent: event,
    value: d_selection.value,
  })
}

// NB: the payload is Listbox's change event. Listbox.ts types `value` as
// `unknown` (its modelValue is polymorphic); for a multiple Listbox it is
// the selected-items array d_selection holds — the cast makes that read
// explicit. `event` is read by the original code but the payload never
// carries it at runtime (it has `originalEvent` instead) — the optional
// field preserves the verbatim read.
function onChangeSelection(params: ListboxChangeEvent & { event?: Event }, listIndex: number) {
  d_selection.value[listIndex] = params.value as unknown[]
  updateSelection(params.event)
}

function onListFocus(event: Event, listType: string) {
  emit('focus', event, listType)
}

function onListBlur(event: Event, listType: string) {
  emit('blur', event, listType)
}

function onReorderUpdate(event: MouseEvent, value: unknown[][], listIndex: number) {
  emit('update:modelValue', value)
  emit('reorder', {
    originalEvent: event,
    value,
    direction: reorderDirection,
    listIndex,
  })
}

function onItemDblClick(event: ListboxOptionDblClickEvent, listIndex: number) {
  if (listIndex === 0)
    moveToTarget({ event: event.originalEvent })
  else if (listIndex === 1)
    moveToSource({ event: event.originalEvent })
}

// Identity-robust index lookup — findIndexInList with a toRaw fallback.
// d_selection reads hand back reactive-wrapped items (the ref deep
// conversion) while the modelValue lists can hold raw objects, so a plain ===
// reports -1 for non-reactive parent data: moves swap at a negative index
// (nothing moves) and transfers splice the LAST item instead of the selected
// one. toRaw-normalizing both sides restores reference identity for every
// data shape; toRaw is a no-op for non-reactive values, so already-working
// cases are unchanged.
function findItemIndex(item: unknown, list: unknown[]): number {
  const index = findIndexInList(item, list)

  if (index !== -1) {
    return index
  }

  const rawItem = toRaw(item)

  for (let i = 0; i < list.length; i++) {
    if (toRaw(list[i]) === rawItem) {
      return i
    }
  }

  return -1
}

function moveUp(event: MouseEvent, listIndex: number) {
  if (d_selection.value && d_selection.value[listIndex]) {
    const valueList = [...props.modelValue[listIndex]]
    const selectionList = d_selection.value[listIndex]
    const selectedIndices = selectionList.map((item: unknown) => findItemIndex(item, valueList)).sort((a: number, b: number) => a - b)

    for (let i = 0; i < selectedIndices.length; i++) {
      const selectedItemIndex = selectedIndices[i]

      if (selectedItemIndex !== 0) {
        const movedItem = valueList[selectedItemIndex]
        const temp = valueList[selectedItemIndex - 1]

        valueList[selectedItemIndex - 1] = movedItem
        valueList[selectedItemIndex] = temp
      }
      else {
        break
      }
    }

    const value = [...props.modelValue]
    value[listIndex] = valueList

    reorderDirection = 'up'
    onReorderUpdate(event, value, listIndex)
  }
}

function moveTop(event: MouseEvent, listIndex: number) {
  if (d_selection.value) {
    const valueList = [...props.modelValue[listIndex]]
    const selectionList = d_selection.value[listIndex]

    for (let i = 0; i < selectionList.length; i++) {
      const selectedItem = selectionList[i]
      const selectedItemIndex = findItemIndex(selectedItem, valueList)

      if (selectedItemIndex !== 0) {
        const movedItem = valueList.splice(selectedItemIndex, 1)[0]

        valueList.unshift(movedItem)
      }
      else {
        break
      }
    }

    const value = [...props.modelValue]
    value[listIndex] = valueList

    reorderDirection = 'top'
    onReorderUpdate(event, value, listIndex)
  }
}

function moveDown(event: MouseEvent, listIndex: number) {
  if (d_selection.value && d_selection.value[listIndex]) {
    const valueList = [...props.modelValue[listIndex]]
    const selectionList = d_selection.value[listIndex]

    const selectedIndices = selectionList.map((item: unknown) => findItemIndex(item, valueList)).sort((a: number, b: number) => b - a)

    for (let i = 0; i < selectedIndices.length; i++) {
      const selectedItemIndex = selectedIndices[i]

      if (selectedItemIndex !== valueList.length - 1) {
        const movedItem = valueList[selectedItemIndex]
        const temp = valueList[selectedItemIndex + 1]

        valueList[selectedItemIndex + 1] = movedItem
        valueList[selectedItemIndex] = temp
      }
      else {
        break
      }
    }

    const value = [...props.modelValue]
    value[listIndex] = valueList

    reorderDirection = 'down'
    onReorderUpdate(event, value, listIndex)
  }
}

function moveBottom(event: MouseEvent, listIndex: number) {
  if (d_selection.value) {
    const valueList = [...props.modelValue[listIndex]]
    const selectionList = d_selection.value[listIndex]

    for (let i = selectionList.length - 1; i >= 0; i--) {
      const selectedItem = selectionList[i]
      const selectedItemIndex = findItemIndex(selectedItem, valueList)

      if (selectedItemIndex !== valueList.length - 1) {
        const movedItem = valueList.splice(selectedItemIndex, 1)[0]

        valueList.push(movedItem)
      }
      else {
        break
      }
    }

    const value = [...props.modelValue]
    value[listIndex] = valueList

    reorderDirection = 'bottom'
    onReorderUpdate(event, value, listIndex)
  }
}

// NB: the event parameter is polymorphic — MouseEvent from the template
// click or the { event: Event } wrapper onItemDblClick builds (upstream
// double-wrap); it only flows into the unconstrained emit payloads.
function moveToTarget(event: MouseEvent | { event: Event }) {
  const selection = d_selection.value && d_selection.value[0]
    ? d_selection.value[0]
    : null
  const sourceList = [...props.modelValue[0]]
  const targetList = [...props.modelValue[1]]

  if (selection) {
    for (let i = 0; i < selection.length; i++) {
      const selectedItem = selection[i]

      // NB: loose `==` kept verbatim (the original's comparison; already in
      // the lint-warning baseline — eqeqeq is a repo 'warn').
      if (findItemIndex(selectedItem, targetList) == -1) {
        targetList.push(sourceList.splice(findItemIndex(selectedItem, sourceList), 1)[0])
      }
    }

    const value = [...props.modelValue]

    value[0] = sourceList
    value[1] = targetList
    emit('update:modelValue', value)

    emit('move-to-target', {
      originalEvent: event,
      items: [
        ...new Set(selection),
      ],
    })

    d_selection.value[0] = []
    updateSelection(event)
  }
}

function moveAllToTarget(event: MouseEvent) {
  if (props.modelValue[0]) {
    let sourceList = [...props.modelValue[0]]
    let targetList = [...props.modelValue[1]]

    emit('move-all-to-target', {
      originalEvent: event,
      items: sourceList,
    })

    targetList = [
      ...targetList,
      ...sourceList,
    ]
    sourceList = []

    const value = [...props.modelValue]

    value[0] = sourceList
    value[1] = targetList
    emit('update:modelValue', value)

    d_selection.value = [[], []]
    updateSelection(event)
  }
}

// NB: the event parameter is polymorphic — see the moveToTarget NB.
function moveToSource(event: MouseEvent | { event: Event }) {
  const selection = d_selection.value && d_selection.value[1]
    ? d_selection.value[1]
    : null
  const sourceList = [...props.modelValue[0]]
  const targetList = [...props.modelValue[1]]

  if (selection) {
    for (let i = 0; i < selection.length; i++) {
      const selectedItem = selection[i]

      // NB: loose `==` kept verbatim (see moveToTarget NB).
      if (findItemIndex(selectedItem, sourceList) == -1) {
        sourceList.push(targetList.splice(findItemIndex(selectedItem, targetList), 1)[0])
      }
    }

    const value = [...props.modelValue]

    value[0] = sourceList
    value[1] = targetList
    emit('update:modelValue', value)

    emit('move-to-source', {
      originalEvent: event,
      items: [
        ...new Set(selection),
      ],
    })

    d_selection.value[1] = []
    updateSelection(event)
  }
}

function moveAllToSource(event: MouseEvent) {
  if (props.modelValue[1]) {
    let sourceList = [...props.modelValue[0]]
    let targetList = [...props.modelValue[1]]

    emit('move-all-to-source', {
      originalEvent: event,
      items: targetList,
    })

    sourceList = [
      ...sourceList,
      ...targetList,
    ]
    targetList = []

    const value = [...props.modelValue]

    value[0] = sourceList
    value[1] = targetList
    emit('update:modelValue', value)

    d_selection.value = [[], []]
    updateSelection(event)
  }
}

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- onItemClick kept for API parity (public method on the original; wired NOWHERE — the original template never binds it; DataView getKey precedent)
function onItemClick(event: MouseEvent, item: unknown, index: number, listIndex: number) {
  const listType = listIndex === 0
    ? 'sourceList'
    : 'targetList'

  itemTouched = false
  const selectionList = d_selection.value[listIndex]
  const selectedIndex = findItemIndex(item, selectionList)
  // NB: loose `!=` kept verbatim (see moveToTarget NB).
  const selected = selectedIndex != -1
  const metaSelection = itemTouched ? false : props.metaKeySelection
  const selectedId = find(refLookup[listType].value!.$el, '[data-pc-section="item"]')[index].getAttribute('id')

  focusedOptionIndex = selectedId
  let _selection: unknown[]

  if (metaSelection) {
    const metaKey = event.metaKey || event.ctrlKey

    if (selected && metaKey) {
      _selection = selectionList.filter((val: unknown, index: number) => index !== selectedIndex)
    }
    else {
      _selection = metaKey
        ? (selectionList
            ? [...selectionList]
            : [])
        : []
      _selection.push(item)
    }
  }
  else {
    if (selected) {
      _selection = selectionList.filter((val: unknown, index: number) => index !== selectedIndex)
    }
    else {
      _selection = selectionList
        ? [...selectionList]
        : []
      _selection.push(item)
    }
  }

  const newSelection = [...d_selection.value]

  newSelection[listIndex] = _selection
  d_selection.value = newSelection

  updateSelection(event)
}

function updateListScroll(listElement: HTMLElement) {
  const listItems = find(listElement, '[data-pc-section="item"][data-p-selected="true"]')

  if (listItems && listItems.length) {
    switch (reorderDirection) {
      case 'up':
        scrollInView(listElement, listItems[0] as HTMLElement)
        break

      case 'top':
        listElement.scrollTop = 0
        break

      case 'down':
        scrollInView(listElement, listItems[listItems.length - 1] as HTMLElement)
        break

      case 'bottom':
        listElement.scrollTop = listElement.scrollHeight
        break

      default:
        break
    }
  }
}

function initMedia() {
  media = window.matchMedia(`(max-width: ${props.breakpoint})`)
  viewChanged.value = media.matches
  bindMediaChangeListener()
}

function destroyMedia() {
  unbindMediaChangeListener()
}

function bindMediaChangeListener() {
  if (media && !mediaChangeListener) {
    mediaChangeListener = (event: MediaQueryListEvent) => {
      viewChanged.value = event.matches
    }

    media.addEventListener('change', mediaChangeListener)
  }
}

function unbindMediaChangeListener() {
  if (media && mediaChangeListener) {
    media.removeEventListener('change', mediaChangeListener)
    mediaChangeListener = null
  }
}

function createStyle() {
  if (!styleElement && !base.isUnstyled.value) {
    styleElement = document.createElement('style')
    styleElement.type = 'text/css'
    setAttribute(styleElement, 'nonce', base.hostInstance.$diatonicvue?.config?.csp?.nonce)
    document.head.appendChild(styleElement)

    // NB: the template literal's inner spacing is INDEPENDENT of the code
    // indentation below (6e/Paginator byte-fidelity rule) — do not reindent.
    const innerHTML = `
@media screen and (max-width: ${props.breakpoint}) {
    .p-picklist[${base.$attrSelector}] {
        flex-direction: column;
    }

    .p-picklist[${base.$attrSelector}] .p-picklist-controls {
        flex-direction: row;
    }
}
`

    styleElement.innerHTML = innerHTML
  }
}

function destroyStyle() {
  if (styleElement) {
    document.head.removeChild(styleElement)
    styleElement = null
  }
}

function moveDisabled(index: number) {
  return props.disabled
    ? true
    : !!(d_selection.value && (!d_selection.value[index] || !d_selection.value[index].length))
}

function moveAllDisabled(list: string) {
  // Original dynamic `this[list]` read (the public proxy unrefs the
  // computed) — listLookup preserves the exact semantics incl. unknown
  // keys (undefined → isEmpty → true).
  return props.disabled
    ? true
    : isEmpty(unref(listLookup[list]))
}

Object.assign(exposed, {
  sourceList,
  targetList,
  onItemDblClick,
  moveUp,
  moveTop,
  moveDown,
  moveBottom,
  moveToTarget,
  moveToSource,
  moveAllToTarget,
  moveAllToSource,
})
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <div v-if="showSourceControls" :class="base.cx('sourceControls')" v-bind="base.ptm('sourceControls')" data-pc-group-section="controls">
      <slot name="sourcecontrolsstart" />
      <Button :aria-label="moveUpAriaLabel" :disabled="moveDisabled(0)" v-bind="{ ...buttonProps, ...moveUpButtonProps }" :pt="base.ptm('pcSourceMoveUpButton')" :unstyled="unstyled" @click="moveUp($event, 0)">
        <template #icon>
          <slot name="moveupicon">
            <AngleUpIcon v-bind="base.ptm('pcSourceMoveUpButton').icon" data-pc-section="moveupicon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveTopAriaLabel" :disabled="moveDisabled(0)" v-bind="{ ...buttonProps, ...moveTopButtonProps }" :pt="base.ptm('pcSourceMoveTopButton')" :unstyled="unstyled" @click="moveTop($event, 0)">
        <template #icon>
          <slot name="movetopicon">
            <AngleDoubleUpIcon v-bind="base.ptm('pcSourceMoveTopButton').icon" data-pc-section="movetopicon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveDownAriaLabel" :disabled="moveDisabled(0)" v-bind="{ ...buttonProps, ...moveDownButtonProps }" :pt="base.ptm('pcSourceMoveDownButton')" :unstyled="unstyled" @click="moveDown($event, 0)">
        <template #icon>
          <slot name="movedownicon">
            <AngleDownIcon v-bind="base.ptm('pcSourceMoveDownButton').icon" data-pc-section="movedownicon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveBottomAriaLabel" :disabled="moveDisabled(0)" v-bind="{ ...buttonProps, ...moveBottomButtonProps }" :pt="base.ptm('pcSourceMoveBottomButton')" :unstyled="unstyled" @click="moveBottom($event, 0)">
        <template #icon>
          <slot name="movebottomicon">
            <AngleDoubleDownIcon v-bind="base.ptm('pcSourceMoveBottomButton').icon" data-pc-section="movebottomicon" />
          </slot>
        </template>
      </Button>
      <slot name="sourcecontrolsend" />
    </div>
    <div :class="base.cx('sourceListContainer')" v-bind="base.ptm('sourceListContainer')" data-pc-group-section="listcontainer">
      <Listbox
        :id="`${idSource}_list`"
        ref="sourceListBox"
        :model-value="d_selection[0]"
        :options="sourceList"
        multiple
        :meta-key-selection="metaKeySelection"
        :list-style="listStyle"
        :scroll-height="scrollHeight"
        :tabindex="sourceList && sourceList.length > 0 ? tabindex : -1"
        :data-key="dataKey"
        :auto-option-focus="autoOptionFocus"
        :focus-on-hover="focusOnHover"
        :striped="striped"
        :disabled="disabled"
        :pt="base.ptm('pcListbox')"
        :unstyled="unstyled"
        data-pc-group-section="list"
        @focus="onListFocus($event, 'sourceList')"
        @blur="onListBlur($event, 'sourceList')"
        @change="onChangeSelection($event, 0)"
        @item-dblclick="onItemDblClick($event, 0)"
      >
        <template v-if="$slots.sourceheader" #header>
          <slot name="sourceheader" />
        </template>
        <template #option="{ option, selected, index }">
          <slot :name="$slots.option ? 'option' : 'item'" :item="option" :option="option" :selected="selected" :index="index" />
        </template>
        <!-- //TODO: item slot deprecated since v4.0. Use option slot. -->
      </Listbox>
    </div>
    <div :class="base.cx('transferControls')" v-bind="base.ptm('transferControls')" data-pc-group-section="controls">
      <slot name="movecontrolsstart" />
      <Button :aria-label="moveToTargetAriaLabel" :disabled="moveDisabled(0)" v-bind="{ ...buttonProps, ...moveToTargetProps }" :pt="base.ptm('pcMoveToTargetButton')" :unstyled="unstyled" @click="moveToTarget">
        <template #icon>
          <slot name="movetotargeticon" :viewChanged="viewChanged">
            <component :is="viewChanged ? AngleDownIcon : AngleRightIcon" v-bind="base.ptm('pcMoveToTargetButton').icon" data-pc-section="movetotargeticon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveAllToTargetAriaLabel" :disabled="moveAllDisabled('sourceList')" v-bind="{ ...buttonProps, ...moveAllToTargetProps }" :pt="base.ptm('pcMoveAllToTargetButton')" :unstyled="unstyled" @click="moveAllToTarget">
        <template #icon>
          <slot name="movealltotargeticon" :viewChanged="viewChanged">
            <component :is="viewChanged ? AngleDoubleDownIcon : AngleDoubleRightIcon" v-bind="base.ptm('pcMoveAllToTargetButton').icon" data-pc-section="movealltotargeticon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveToSourceAriaLabel" :disabled="moveDisabled(1)" v-bind="{ ...buttonProps, ...moveToSourceProps }" :pt="base.ptm('pcMoveToSourceButton')" :unstyled="unstyled" @click="moveToSource">
        <template #icon>
          <slot name="movetosourceicon" :viewChanged="viewChanged">
            <component :is="viewChanged ? AngleUpIcon : AngleLeftIcon" v-bind="base.ptm('pcMoveToSourceButton').icon" data-pc-section="movetosourceicon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveAllToSourceAriaLabel" :disabled="moveAllDisabled('targetList')" v-bind="{ ...buttonProps, ...moveAllToSourceProps }" :pt="base.ptm('pcMoveAllToSourceButton')" :unstyled="unstyled" @click="moveAllToSource">
        <template #icon>
          <slot name="movealltosourceicon" :viewChanged="viewChanged">
            <component :is="viewChanged ? AngleDoubleUpIcon : AngleDoubleLeftIcon" v-bind="base.ptm('pcMoveAllToSourceButton').icon" data-pc-section="movealltosourceicon" />
          </slot>
        </template>
      </Button>
      <slot name="movecontrolsend" />
    </div>
    <div :class="base.cx('targetListContainer')" v-bind="base.ptm('targetListContainer')" data-pc-group-section="listcontainer">
      <Listbox
        :id="`${idTarget}_list`"
        ref="targetListBox"
        :model-value="d_selection[1]"
        :options="targetList"
        multiple
        :meta-key-selection="metaKeySelection"
        :list-style="listStyle"
        :scroll-height="scrollHeight"
        :tabindex="targetList && targetList.length > 0 ? tabindex : -1"
        :data-key="dataKey"
        :auto-option-focus="autoOptionFocus"
        :focus-on-hover="focusOnHover"
        :striped="striped"
        :disabled="disabled"
        :pt="base.ptm('pcListbox')"
        :unstyled="unstyled"
        data-pc-group-section="list"
        @focus="onListFocus($event, 'targetList')"
        @blur="onListBlur($event, 'targetList')"
        @change="onChangeSelection($event, 1)"
        @item-dblclick="onItemDblClick($event, 1)"
      >
        <template v-if="$slots.targetheader" #header>
          <slot name="targetheader" />
        </template>
        <template #option="{ option, selected, index }">
          <slot :name="$slots.option ? 'option' : 'item'" :item="option" :option="option" :selected="selected" :index="index" />
        </template>
        <!-- //TODO: item slot deprecated since v4.0. Use option slot. -->
      </Listbox>
    </div>
    <div v-if="showTargetControls" :class="base.cx('targetControls')" v-bind="base.ptm('targetControls')" data-pc-group-section="controls">
      <slot name="targetcontrolsstart" />
      <Button :aria-label="moveUpAriaLabel" :disabled="moveDisabled(1)" v-bind="{ ...buttonProps, ...moveUpButtonProps }" :pt="base.ptm('pcTargetMoveUpButton')" :unstyled="unstyled" @click="moveUp($event, 1)">
        <template #icon>
          <slot name="moveupicon">
            <AngleUpIcon v-bind="base.ptm('pcTargetMoveUpButton').icon" data-pc-section="moveupicon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveTopAriaLabel" :disabled="moveDisabled(1)" v-bind="{ ...buttonProps, ...moveTopButtonProps }" :pt="base.ptm('pcTargetMoveTopButton')" :unstyled="unstyled" @click="moveTop($event, 1)">
        <template #icon>
          <slot name="movetopicon">
            <AngleDoubleUpIcon v-bind="base.ptm('pcTargetMoveTopButton').icon" data-pc-section="movetopicon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveDownAriaLabel" :disabled="moveDisabled(1)" v-bind="{ ...buttonProps, ...moveDownButtonProps }" :pt="base.ptm('pcTargetMoveDownButton')" :unstyled="unstyled" @click="moveDown($event, 1)">
        <template #icon>
          <slot name="movedownicon">
            <AngleDownIcon v-bind="base.ptm('pcTargetMoveDownButton').icon" data-pc-section="movedownicon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveBottomAriaLabel" :disabled="moveDisabled(1)" v-bind="{ ...buttonProps, ...moveBottomButtonProps }" :pt="base.ptm('pcTargetMoveBottomButton')" :unstyled="unstyled" @click="moveBottom($event, 1)">
        <template #icon>
          <slot name="movebottomicon">
            <AngleDoubleDownIcon v-bind="base.ptm('pcTargetMoveBottomButton').icon" data-pc-section="movebottomicon" />
          </slot>
        </template>
      </Button>
      <slot name="targetcontrolsend" />
    </div>
  </div>
</template>
