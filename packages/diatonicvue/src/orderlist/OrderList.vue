<script setup lang="ts">
import type { ListboxChangeEvent } from 'diatonicvue/listbox'
import type { PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import AngleDoubleDownIcon from '@diatonicvue/icons/angledoubledown'
import AngleDoubleUpIcon from '@diatonicvue/icons/angledoubleup'
import AngleDownIcon from '@diatonicvue/icons/angledown'
import AngleUpIcon from '@diatonicvue/icons/angleup'
import { find, findSingle, scrollInView, setAttribute } from 'diatonicuix/utils/dom'
import { findIndexInList, isNotEmpty } from 'diatonicuix/utils/object'
import Button from 'diatonicvue/button'
import Listbox from 'diatonicvue/listbox'
import OrderListStyle from 'diatonicvue/orderlist/style'
import { computed, onBeforeUnmount, onMounted, onUpdated, provide, reactive, ref, toRaw } from 'vue'

defineOptions({
  name: 'OrderList',
  inheritAttrs: false,
})

// Props verbatim from BaseOrderList.vue (<script setup> has no props
// inheritance).
const props = defineProps({
  ...baseComponentProps,
  modelValue: {
    type: Array as PropType<unknown[]>,
    default: null,
  },
  selection: {
    type: Array as PropType<unknown[]>,
    default: null,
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
  tabindex: {
    type: Number,
    default: 0,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  ariaLabelledby: {
    type: String,
    default: null,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
})

const emit = defineEmits([
  'update:modelValue',
  'reorder',
  'update:selection',
  'selection-change',
  'focus',
  'blur',
])

// NB: the original's root-level `itemTouched: false` custom option was dead
// (declared, never read or written — PickList's counterpart is live but out
// of scope) → deleted. The original's registered-but-unused `ripple`
// directive import (no `v-ripple` in the template) → deleted.

// The original's mutable non-reactive instance fields (root-level custom
// options) → closure lets (exact Options semantics: no reactivity, persist
// across renders).
let reorderDirection: 'bottom' | 'down' | 'top' | 'up' | null = null
let styleElement: HTMLStyleElement | null = null
let list: HTMLElement | null = null

// Mirrors the original's `data()` state. Top-level ref so VTU's setData
// (`__isScriptSetup` → setupState merge) can write it (OrderList spec).
const d_selection = ref<unknown[]>(props.selection)

// The reactive mirror backs the `$params.state` / `$data` channel for PT
// callbacks. NB: the OrderListState d.ts `id` field is stale — the original's
// `$data` only ever held `d_selection` (both d.ts fields carry the same
// copy-pasted comment).
const state = reactive({ d_selection })

// Template ref for the Listbox (the original read `this.$refs.listbox.$el`).
const listbox = ref<{ $el: HTMLElement } | null>(null)

// Spec-read members surfaced through the facade (OrderList spec calls the
// move handlers via wrapper.vm); filled after their definitions (TabView
// precedent).
const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { style: OrderListStyle, exposed, state })

const { $id } = base

// Provide $pcOrderList and $parentInstance (mirroring BaseOrderList's
// provide topology) so child components and legacy $parentInstance
// consumers see this instance.
provide('$pcOrderList', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const moveUpAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.moveUp : undefined)
const moveTopAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.moveTop : undefined)
const moveDownAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.moveDown : undefined)
const moveBottomAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.moveBottom : undefined)
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- hasSelectedOption kept for API parity (computed on the original; not read internally)
const hasSelectedOption = computed(() => {
  return isNotEmpty(d_selection.value)
})

// NB: the event parameter is the params.event read from onChangeSelection
// (see the NB there — never present at runtime); it only flows into the
// unconstrained selection-change payload.
function updateSelection(event: Event | undefined) {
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
function onChangeSelection(params: ListboxChangeEvent & { event?: Event }) {
  d_selection.value = params.value as unknown[]
  updateSelection(params.event)
}

function onListFocus(event: Event) {
  emit('focus', event)
}

function onListBlur(event: Event) {
  emit('blur', event)
}

function onReorderUpdate(event: MouseEvent, value: unknown[]) {
  emit('update:modelValue', value)
  emit('reorder', {
    originalEvent: event,
    value,
    direction: reorderDirection,
  })
}

// Identity-robust index lookup — findIndexInList with a toRaw fallback.
// d_selection reads hand back reactive-wrapped items (the ref deep
// conversion) while the modelValue list can hold raw objects, so a plain ===
// reports -1 for non-reactive parent data and the move swaps at a negative
// index (nothing moves). toRaw-normalizing both sides restores reference
// identity for every data shape; toRaw is a no-op for non-reactive values,
// so already-working cases are unchanged.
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

function moveUp(event: MouseEvent) {
  if (d_selection.value) {
    const value = [...props.modelValue]

    for (let i = 0; i < d_selection.value.length; i++) {
      const selectedItem = d_selection.value[i]
      const selectedItemIndex = findItemIndex(selectedItem, value)

      if (selectedItemIndex !== 0) {
        const movedItem = value[selectedItemIndex]
        const temp = value[selectedItemIndex - 1]

        value[selectedItemIndex - 1] = movedItem
        value[selectedItemIndex] = temp
      }
      else {
        break
      }
    }

    reorderDirection = 'up'
    onReorderUpdate(event, value)
  }
}

function moveTop(event: MouseEvent) {
  if (d_selection.value) {
    const value = [...props.modelValue]

    for (let i = 0; i < d_selection.value.length; i++) {
      const selectedItem = d_selection.value[i]
      const selectedItemIndex = findItemIndex(selectedItem, value)

      if (selectedItemIndex !== 0) {
        const movedItem = value.splice(selectedItemIndex, 1)[0]

        value.unshift(movedItem)
      }
      else {
        break
      }
    }

    reorderDirection = 'top'
    onReorderUpdate(event, value)
  }
}

function moveDown(event: MouseEvent) {
  if (d_selection.value) {
    const value = [...props.modelValue]

    for (let i = d_selection.value.length - 1; i >= 0; i--) {
      const selectedItem = d_selection.value[i]
      const selectedItemIndex = findItemIndex(selectedItem, value)

      if (selectedItemIndex !== value.length - 1) {
        const movedItem = value[selectedItemIndex]
        const temp = value[selectedItemIndex + 1]

        value[selectedItemIndex + 1] = movedItem
        value[selectedItemIndex] = temp
      }
      else {
        break
      }
    }

    reorderDirection = 'down'
    onReorderUpdate(event, value)
  }
}

function moveBottom(event: MouseEvent) {
  if (d_selection.value) {
    const value = [...props.modelValue]

    for (let i = d_selection.value.length - 1; i >= 0; i--) {
      const selectedItem = d_selection.value[i]
      const selectedItemIndex = findItemIndex(selectedItem, value)

      if (selectedItemIndex !== value.length - 1) {
        const movedItem = value.splice(selectedItemIndex, 1)[0]

        value.push(movedItem)
      }
      else {
        break
      }
    }

    reorderDirection = 'bottom'
    onReorderUpdate(event, value)
  }
}

// Spec-read move surface (see `exposed` above).
Object.assign(exposed, {
  moveUp,
  moveTop,
  moveDown,
  moveBottom,
})

function updateListScroll() {
  list = findSingle(listbox.value!.$el, '[data-pc-section="list"]') as HTMLElement

  const listItems = find(list, '[data-pc-section="item"][data-p-selected="true"]')

  if (listItems && listItems.length) {
    switch (reorderDirection) {
      case 'up':
        scrollInView(list, listItems[0] as HTMLElement)
        break

      case 'top':
        list.scrollTop = 0
        break

      case 'down':
        scrollInView(list, listItems[listItems.length - 1] as HTMLElement)
        break

      case 'bottom':
        list.scrollTop = list.scrollHeight
        break

      default:
        break
    }
  }
}

function createStyle() {
  if (!styleElement && !base.isUnstyled.value) {
    styleElement = document.createElement('style')
    styleElement.type = 'text/css'
    setAttribute(styleElement, 'nonce', base.hostInstance.$diatonicvue?.config?.csp?.nonce)
    document.head.appendChild(styleElement)

    const innerHTML = `
@media screen and (max-width: ${props.breakpoint}) {
    .p-orderlist[${base.hostInstance.$attrSelector}] {
        flex-direction: column;
    }

    .p-orderlist[${base.hostInstance.$attrSelector}] .p-orderlist-controls {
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

function moveDisabled() {
  return props.disabled
    ? true
    : !!(!d_selection.value || !d_selection.value.length)
}

onBeforeUnmount(() => {
  destroyStyle()
})

onUpdated(() => {
  if (reorderDirection) {
    updateListScroll()
    reorderDirection = null
  }
})

onMounted(() => {
  if (props.responsive) {
    createStyle()
  }
})
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <div :class="base.cx('controls')" v-bind="base.ptm('controls')">
      <slot name="controlsstart" />
      <Button :aria-label="moveUpAriaLabel" :disabled="moveDisabled()" v-bind="{ ...buttonProps, ...moveUpButtonProps }" :pt="base.ptm('pcMoveUpButton')" :unstyled="unstyled" @click="moveUp">
        <template #icon>
          <slot name="moveupicon">
            <AngleUpIcon v-bind="base.ptm('pcMoveUpButton').icon" data-pc-section="moveupicon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveTopAriaLabel" :disabled="moveDisabled()" v-bind="{ ...buttonProps, ...moveTopButtonProps }" :pt="base.ptm('pcMoveTopButton')" :unstyled="unstyled" @click="moveTop">
        <template #icon>
          <slot name="movetopicon">
            <AngleDoubleUpIcon v-bind="base.ptm('pcMoveTopButton').icon" data-pc-section="movetopicon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveDownAriaLabel" :disabled="moveDisabled()" v-bind="{ ...buttonProps, ...moveDownButtonProps }" :pt="base.ptm('pcMoveDownButton')" :unstyled="unstyled" @click="moveDown">
        <template #icon>
          <slot name="movedownicon">
            <AngleDownIcon v-bind="base.ptm('pcMoveDownButton').icon" data-pc-section="movedownicon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveBottomAriaLabel" :disabled="moveDisabled()" v-bind="{ ...buttonProps, ...moveBottomButtonProps }" :pt="base.ptm('pcMoveBottomButton')" :unstyled="unstyled" @click="moveBottom">
        <template #icon>
          <slot name="movebottomicon">
            <AngleDoubleDownIcon v-bind="base.ptm('pcMoveBottomButton').icon" data-pc-section="movebottomicon" />
          </slot>
        </template>
      </Button>
      <slot name="controlsend" />
    </div>
    <Listbox
      :id="$id"
      ref="listbox"
      :model-value="d_selection"
      :options="modelValue"
      multiple
      :meta-key-selection="metaKeySelection"
      :list-style="listStyle"
      :scroll-height="scrollHeight"
      :tabindex="tabindex"
      :data-key="dataKey"
      :auto-option-focus="autoOptionFocus"
      :focus-on-hover="focusOnHover"
      :striped="striped"
      :disabled="disabled"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :pt="base.ptm('pcListbox')"
      :unstyled="unstyled"
      @focus="onListFocus"
      @blur="onListBlur"
      @change="onChangeSelection"
    >
      <template v-if="$slots.header" #header>
        <slot name="header" />
      </template>
      <template #option="{ option, selected, index }">
        <slot :name="$slots.option ? 'option' : 'item'" :item="option" :option="option" :selected="selected" :index="index" />
      </template>
      <!-- //TODO: item slot deprecated since v4.0. Use option slot. -->
    </Listbox>
  </div>
</template>
