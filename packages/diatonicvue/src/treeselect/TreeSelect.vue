<script setup lang="ts">
import type { HintedString } from '@diatonicvue/core'
import type { TreeExpandedKeys, TreeSelectionKeys } from 'diatonicvue/tree'
import type { TreeNode } from 'diatonicvue/treenode'
import type { PropType } from 'vue'
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps } from '@diatonicvue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@diatonicvue/core/usebaseinput'
import { ConnectedOverlayScrollHandler } from '@diatonicvue/core/utils'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import TimesIcon from '@diatonicvue/icons/times'
import { absolutePosition, addStyle, find, findSingle, focus as focusUtility, getFirstFocusableElement, getFocusableElements, getLastFocusableElement, getOuterWidth, isTouchDevice, relativePosition } from 'diatonicuix/utils/dom'
import { isNotEmpty } from 'diatonicuix/utils/object'
import { ZIndex } from 'diatonicuix/utils/zindex'
import Chip from 'diatonicvue/chip'
import OverlayEventBus from 'diatonicvue/overlayeventbus'
import Portal from 'diatonicvue/portal'
import TSTree from 'diatonicvue/tree'
import TreeSelectStyle from 'diatonicvue/treeselect/style'
import { computed, nextTick, onBeforeUnmount, onMounted, provide, reactive, ref, watch } from 'vue'

defineOptions({
  name: 'TreeSelect',
  inheritAttrs: false,
  // NB: the original also registered a `ripple` directive, but the template
  // never uses `v-ripple` — dead registration, dropped in the conversion.
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
  // BaseTreeSelect.vue props (verbatim — <script setup> has no props inheritance)
  options: {
    type: Array as PropType<TreeNode[]>,
  },
  scrollHeight: {
    type: String,
    default: '20rem',
  },
  placeholder: {
    type: String,
    default: null,
  },
  tabindex: {
    type: Number,
    default: null,
  },
  selectionMode: {
    type: String,
    default: 'single',
  },
  selectedItemsLabel: {
    type: String,
    default: null,
  },
  maxSelectedLabels: {
    type: Number,
    default: null,
  },
  appendTo: {
    type: [String, Object] as PropType<HintedString<'body' | 'self'> | HTMLElement>,
    default: 'body',
  },
  emptyMessage: {
    type: String,
    default: null,
  },
  display: {
    type: String,
    default: 'comma',
  },
  metaKeySelection: {
    type: Boolean,
    default: false,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  loadingIcon: {
    type: String,
    default: undefined,
  },
  loadingMode: {
    type: String,
    default: 'mask',
  },
  showClear: {
    type: Boolean,
    default: false,
  },
  clearIcon: {
    type: String,
    default: undefined,
  },
  filter: {
    type: Boolean,
    default: false,
  },
  filterBy: {
    type: [String, Function] as PropType<string | ((node: TreeNode) => string)>,
    default: 'label',
  },
  filterMode: {
    type: String,
    default: 'lenient',
  },
  filterPlaceholder: {
    type: String,
    default: null,
  },
  filterLocale: {
    type: String,
    default: undefined,
  },
  inputId: {
    type: String,
    default: null,
  },
  inputClass: {
    type: [String, Object],
    default: null,
  },
  inputStyle: {
    type: Object,
    default: null,
  },
  inputProps: {
    type: null,
    default: null,
  },
  panelClass: {
    type: [String, Object],
    default: null,
  },
  panelProps: {
    type: null,
    default: null,
  },
  ariaLabelledby: {
    type: String,
    default: null,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
  expandedKeys: {
    type: null,
    default: null,
  },
})

// BaseEditableHolder declares ['update:modelValue', 'value-change']; the
// original merged them with TreeSelect's own emits.
const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'before-show',
  'before-hide',
  'change',
  'show',
  'hide',
  'node-select',
  'node-unselect',
  'node-expand',
  'node-collapse',
  'filter',
  'focus',
  'blur',
  'update:expandedKeys',
])

// Mirrors the original's `data()` state.
const focused = ref(false)
const overlayVisible = ref(false)
const d_expandedKeys = ref<TreeExpandedKeys>(props.expandedKeys || {})

// The original's instance-level (non-reactive) custom options — per-instance
// closure state (Options API `ctx` storage, initialized on first write).
let outsideClickListener: ((event: Event) => void) | null = null
let resizeListener: (() => void) | null = null
let scrollHandler: ConnectedOverlayScrollHandler | null = null
let overlay: HTMLElement | null = null
let selfChange = false
let selfClick = false

// Template refs (originally `this.$refs.*`). NB: `clearIcon` is a template-only
// ref (never read by the original script) and the expression `clearIcon`
// resolves to the PROP (Select.vue precedent) — it falls back to `instance.refs`
// like before.
const focusInput = ref<HTMLInputElement | null>(null)
// NB: the published `diatonicvue/tree` type is the core `DefineComponent` shim
// (no `$el` member — verified via typecheck probe), so the ref is typed by
// its actual use surface: the Tree root DOM element (`tree.value!.$el` in
// onArrowDownKey). The runtime value is the TSTree component instance, whose
// `$el` is the root element.
const tree = ref<{ $el: HTMLElement } | null>(null)
const container = ref<HTMLElement | null>(null)
const firstHiddenFocusableElementOnOverlay = ref<HTMLElement | null>(null)
const lastHiddenFocusableElementOnOverlay = ref<HTMLElement | null>(null)

// Style callbacks read $invalid/$variant/$filled/$fluid/hasFluid/label/emptyValue
// AND focused/overlayVisible through the facade (TreeSelectStyle reads
// `instance.focused`, not `$params.state.focused`); the exposed object is
// filled AFTER the definitions (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseInput(props, {
  style: TreeSelectStyle,
  exposed: styleExposed,
  state: reactive({ focused, overlayVisible, d_expandedKeys }),
})

// Provide $pcTreeSelect and $parentInstance (mirroring BaseTreeSelect's provide topology)
provide('$pcTreeSelect', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { d_value, $filled, writeValue, $id } = base

const nodeMap = computed(() => {
  const nodeMap: Record<string, TreeNode> = {}

  props.options?.forEach(node => fillNodeMap(node, nodeMap))

  return nodeMap
})

const selectedNodes = computed(() => {
  const selectedNodes: TreeNode[] = []

  if (d_value.value && props.options && props.options.length > 0) {
    Object.keys(d_value.value).forEach((key) => {
      const node = nodeMap.value[key]

      if (isSelected(node, d_value.value)) {
        selectedNodes.push(node)
      }
    })
  }

  return selectedNodes
})

const label = computed(() => {
  const value = selectedNodes.value
  let label: string | null

  if (value.length) {
    if (isNotEmpty(props.maxSelectedLabels) && value.length > props.maxSelectedLabels) {
      label = getSelectedItemsLabel()
    }
    else {
      label = value.map(node => node.label).join(', ')
    }
  }
  else {
    label = props.placeholder
  }

  return label
})

const chipSelectedItems = computed(() => isNotEmpty(props.maxSelectedLabels) && d_value.value && Object.keys(d_value.value).length > props.maxSelectedLabels)

const emptyMessageText = computed(() => props.emptyMessage || base.hostInstance.$diatonicvue.config.locale.emptyMessage)

const emptyValue = computed(() => !$filled.value)

const emptyOptions = computed(() => !props.options || props.options.length === 0)

const listId = computed(() => `${$id.value}_list`)

// NB: the original's own `hasFluid` computed (overriding BaseInput's
// deprecated one: `isEmpty(fluid) ? !!$pcFluid : fluid`) is equivalent to
// the composable's `$fluid` (`fluid ?? !!$pcFluid`) for the boolean prop
// domain, so it is re-surfaced as an alias of `base.hasFluid` — the vm
// surface (Options API computeds are public) must keep it.
const hasFluid = base.hasFluid

const isClearIconVisible = computed(() => props.showClear && d_value.value != null && isNotEmpty(props.options) && !props.disabled && !props.loading)

Object.assign(styleExposed, {
  $filled: base.$filled,
  $invalid: base.$invalid,
  $variant: base.$variant,
  $fluid: base.$fluid,
  hasFluid,
  label,
  emptyValue,
  // NB: TreeSelectStyle's root reads `instance.focused`/`instance.overlayVisible`
  // (unlike SelectStyle, which reads `$params.state.focused`). The public-proxy
  // fallback cannot serve script-setup bindings (`hasSetupBinding` excludes
  // `__isScriptSetup`), so they must ride the `exposed` channel. Refs are
  // unwrapped by the facade trap — reactivity preserved.
  focused,
  overlayVisible,
})

// Watchers (mirroring the Options API `watch` option; modelValue is immediate)
watch(() => props.modelValue, () => {
  if (!selfChange) {
    updateTreeState()
  }

  selfChange = false
}, { immediate: true })

watch(() => props.options, () => {
  updateTreeState()
})

watch(() => props.expandedKeys, (value) => {
  d_expandedKeys.value = value
})

onMounted(() => {
  updateTreeState()
})

onBeforeUnmount(() => {
  unbindOutsideClickListener()
  unbindResizeListener()

  if (scrollHandler) {
    scrollHandler.destroy()
    scrollHandler = null
  }

  if (overlay) {
    ZIndex.clear(overlay)
    overlay = null
  }
})

function show() {
  emit('before-show')
  overlayVisible.value = true
}

function hide() {
  emit('before-hide')
  overlayVisible.value = false
  focusInput.value!.focus()
}

function onFocus(event: FocusEvent) {
  focused.value = true
  emit('focus', event)
}

function onBlur(event: FocusEvent) {
  focused.value = false
  emit('blur', event)
  base.formField.value.onBlur?.()
}

function onClick(event: MouseEvent) {
  if (props.disabled) {
    return
  }

  // NB: click target is always an element here (the original dereferenced
  // `event.target.tagName`/`.closest` unguarded — its untyped parameter
  // hid the same assumption).
  const target = event.target as HTMLElement

  if (
    target.tagName === 'INPUT'
    || target.getAttribute('data-pc-section') === 'clearicon'
    || target.closest('[data-pc-section="clearicon"]')
  ) {
    return
  }

  if (!overlay || !overlay.contains(target)) {
    if (overlayVisible.value)
      hide()
    else show()

    focusUtility(focusInput.value!)
  }
}

function onClearClick() {
  onSelectionChange(null)
}

function onSelectionChange(keys: TreeSelectionKeys | null) {
  selfChange = true
  writeValue(keys)
  emit('change', keys)
}

function onNodeSelect(node: TreeNode) {
  emit('node-select', node)

  if (props.selectionMode === 'single') {
    hide()
  }
}

function onNodeUnselect(node: TreeNode) {
  emit('node-unselect', node)
}

function onNodeToggle(keys: TreeExpandedKeys) {
  d_expandedKeys.value = keys

  emit('update:expandedKeys', d_expandedKeys.value)
}

function getSelectedItemsLabel() {
  const pattern = /\{(.*?)\}/
  const selectedItemsLabel = props.selectedItemsLabel || base.hostInstance.$diatonicvue.config.locale.selectionMessage

  if (pattern.test(selectedItemsLabel)) {
    return selectedItemsLabel.replace(selectedItemsLabel.match(pattern)[0], `${Object.keys(d_value.value).length}`)
  }

  return selectedItemsLabel
}

function onFirstHiddenFocus(event: FocusEvent) {
  const focusableEl = event.relatedTarget === focusInput.value
    ? getFirstFocusableElement(overlay!, ':not([data-p-hidden-focusable="true"])')
    : focusInput.value

  focusUtility(focusableEl as HTMLElement)
}

function onLastHiddenFocus(event: FocusEvent) {
  const focusableEl = event.relatedTarget === focusInput.value
    ? getLastFocusableElement(overlay!, ':not([data-p-hidden-focusable="true"])')
    : focusInput.value

  focusUtility(focusableEl as HTMLElement)
}

function onKeyDown(event: KeyboardEvent) {
  switch (event.code) {
    case 'ArrowDown':
      onArrowDownKey(event)
      break

    case 'Space':
    case 'Enter':
    case 'NumpadEnter':
      onEnterKey(event)
      break

    case 'Escape':
      onEscapeKey(event)
      break

    case 'Tab':
      onTabKey(event)
      break

    default:
      break
  }
}

function onArrowDownKey(event: KeyboardEvent) {
  if (overlayVisible.value)
    return

  show()

  nextTick(() => {
    const treeNodeEl = find(tree.value!.$el, '[data-pc-section="treeitem"]')
    const focusedElement = [...treeNodeEl].find(item => item.getAttribute('tabindex') === '0')

    focusUtility(focusedElement as HTMLElement)
  })

  event.preventDefault()
}

function onEnterKey(event: KeyboardEvent) {
  if (overlayVisible.value) {
    hide()
  }
  else {
    onArrowDownKey(event)
  }

  event.preventDefault()
}

function onEscapeKey(event: KeyboardEvent) {
  if (overlayVisible.value) {
    hide()
    event.preventDefault()
  }
}

function onTabKey(event: KeyboardEvent, pressedInInputText = false) {
  if (!pressedInInputText) {
    if (overlayVisible.value && hasFocusableElements()) {
      focusUtility(firstHiddenFocusableElementOnOverlay.value!)

      event.preventDefault()
    }
  }
}

function hasFocusableElements() {
  return getFocusableElements(overlay!, ':not([data-p-hidden-focusable="true"])').length > 0
}

function onOverlayEnter(el: Element) {
  const element = el as HTMLElement

  ZIndex.set('overlay', element, base.hostInstance.$diatonicvue.config.zIndex.overlay)

  addStyle(element, { position: 'absolute', top: '0' })
  alignOverlay()
  focus()

  // Issue: #7508
  base.$attrSelector && el.setAttribute(base.$attrSelector, '')
}

function onOverlayAfterEnter() {
  bindOutsideClickListener()
  bindScrollListener()
  bindResizeListener()
  scrollValueInView()
  emit('show')
}

function onOverlayLeave() {
  unbindOutsideClickListener()
  unbindScrollListener()
  unbindResizeListener()
  emit('hide')
  overlay = null
}

function onOverlayAfterLeave(el: Element) {
  ZIndex.clear(el as HTMLElement)
}

// NB: the imported DOM `focus` utility is aliased to `focusUtility` — the
// original's `focus()` METHOD keeps its name (onOverlayEnter calls it); the
// two lived in different namespaces (module vs `this`) in the Options API.
function focus() {
  const focusableElements = getFocusableElements(overlay!)

  if (focusableElements && focusableElements.length > 0) {
    (focusableElements[0] as HTMLElement).focus()
  }
}

function alignOverlay() {
  if (props.appendTo === 'self') {
    relativePosition(overlay!, base.hostInstance.$el)
  }
  else {
    overlay!.style.minWidth = `${getOuterWidth(base.hostInstance.$el)}px`
    absolutePosition(overlay!, base.hostInstance.$el)
  }
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: Event) => {
      if (overlayVisible.value && !selfClick && isOutsideClicked(event)) {
        hide()
      }

      selfClick = false
    }

    document.addEventListener('click', outsideClickListener, true)
  }
}

function unbindOutsideClickListener() {
  if (outsideClickListener) {
    document.removeEventListener('click', outsideClickListener, true)
    outsideClickListener = null
  }
}

function bindScrollListener() {
  if (!scrollHandler) {
    scrollHandler = new ConnectedOverlayScrollHandler(container.value, () => {
      if (overlayVisible.value) {
        hide()
      }
    })
  }

  scrollHandler.bindScrollListener()
}

function unbindScrollListener() {
  if (scrollHandler) {
    scrollHandler.unbindScrollListener()
  }
}

function bindResizeListener() {
  if (!resizeListener) {
    resizeListener = () => {
      if (overlayVisible.value && !isTouchDevice()) {
        hide()
      }
    }

    window.addEventListener('resize', resizeListener)
  }
}

function unbindResizeListener() {
  if (resizeListener) {
    window.removeEventListener('resize', resizeListener)
    resizeListener = null
  }
}

function isOutsideClicked(event: Event) {
  const target = event.target as HTMLElement

  return !(base.hostInstance.$el.isSameNode(target) || base.hostInstance.$el.contains(target) || (overlay && overlay.contains(target)))
}

function overlayRef(el: HTMLElement | null) {
  overlay = el
}

function onOverlayClick(event: MouseEvent) {
  OverlayEventBus.emit('overlay-click', {
    originalEvent: event,
    target: base.hostInstance.$el,
  })

  selfClick = true
}

function onOverlayKeydown(event: KeyboardEvent) {
  if (event.code === 'Escape')
    hide()
}

function fillNodeMap(node: TreeNode, nodeMap: Record<string, TreeNode>) {
  nodeMap[node.key] = node

  if (node.children && node.children.length > 0) {
    node.children.forEach((children: TreeNode) => fillNodeMap(children, nodeMap))
  }
}

function isSelected(node: TreeNode, keys: TreeSelectionKeys) {
  return props.selectionMode === 'checkbox'
    ? keys[node?.key] && (keys[node?.key] as { checked: boolean, partialChecked: boolean }).checked
    : keys[node?.key]
}

function updateTreeState() {
  const keys = { ...d_value.value }

  if (keys && props.options && props.options.length > 0) {
    updateTreeBranchState(null, null, keys)
  }
}

// NB: `path` is `null` only on the root call (which takes the else branch);
// every recursive call passes a fresh or propagated array, so inside the
// `node` branch it is always non-null — the original dereferenced it
// unguarded the same way.
function updateTreeBranchState(node: TreeNode | null, path: string[] | null, keys: TreeSelectionKeys) {
  if (node) {
    if (isSelected(node, keys)) {
      expandPath(path!)
      delete keys[node.key]
    }

    if (Object.keys(keys).length && node.children) {
      for (const childNode of node.children) {
        path!.push(node.key)
        updateTreeBranchState(childNode, path, keys)
      }
    }
  }
  else {
    for (const childNode of props.options!) {
      updateTreeBranchState(childNode, [], keys)
    }
  }
}

function expandPath(path: string[]) {
  if (path.length > 0) {
    for (const key of path) {
      d_expandedKeys.value[key] = true
    }

    d_expandedKeys.value = { ...d_expandedKeys.value }
    emit('update:expandedKeys', d_expandedKeys.value)
  }
}

function scrollValueInView() {
  if (overlay) {
    const selectedItem = findSingle(overlay, '[data-p-selected="true"]')

    if (selectedItem) {
      selectedItem.scrollIntoView({ block: 'nearest', inline: 'start' })
    }
  }
}
</script>

<template>
  <div ref="container" :class="base.cx('root')" :style="base.sx('root')" v-bind="base.ptmi('root')" @click="onClick">
    <div class="p-hidden-accessible" v-bind="base.ptm('hiddenInputContainer')" :data-p-hidden-accessible="true">
      <input
        :id="inputId"
        ref="focusInput"
        type="text"
        role="combobox"
        :class="inputClass"
        :style="inputStyle"
        readonly
        :disabled="disabled"
        :tabindex="!disabled ? tabindex : -1"
        :aria-labelledby="ariaLabelledby"
        :aria-label="ariaLabel"
        aria-haspopup="tree"
        :aria-expanded="overlayVisible"
        :aria-controls="overlayVisible ? listId : undefined"
        v-bind="{ ...inputProps, ...base.ptm('hiddenInput') }"
        @focus="onFocus($event)"
        @blur="onBlur($event)"
        @keydown="onKeyDown($event)"
      >
    </div>
    <div :class="base.cx('labelContainer')" v-bind="base.ptm('labelContainer')">
      <div :class="base.cx('label')" v-bind="base.ptm('label')">
        <slot name="value" :value="selectedNodes" :placeholder="placeholder">
          <template v-if="display === 'comma'">
            {{ label || 'empty' }}
          </template>
          <template v-else-if="display === 'chip'">
            <template v-if="chipSelectedItems">
              <span>{{ label }}</span>
            </template>
            <template v-else>
              <div v-for="node of selectedNodes" :key="node.key" :class="base.cx('chipItem')" v-bind="base.ptm('chipItem')">
                <Chip :class="base.cx('pcChip')" :label="node.label" :unstyled="unstyled" :pt="base.ptm('pcChip')" />
              </div>
              <template v-if="emptyValue">
                {{ placeholder || 'empty' }}
              </template>
            </template>
          </template>
        </slot>
      </div>
    </div>
    <slot v-if="isClearIconVisible" name="clearicon" :class="base.cx('clearIcon')" :clearCallback="onClearClick">
      <!-- eslint-disable-next-line vue/no-unused-refs -- $refs topology kept verbatim from the Options API original (dead but public plumbing) -->
      <component :is="clearIcon ? 'i' : TimesIcon" ref="clearIcon" :class="[base.cx('clearIcon'), clearIcon]" v-bind="base.ptm('clearIcon')" data-pc-section="clearicon" @click="onClearClick" />
    </slot>
    <div :class="base.cx('dropdown')" role="button" aria-haspopup="tree" :aria-expanded="overlayVisible" v-bind="base.ptm('dropdown')">
      <!-- TODO: triggericon is deprecated since v4.0 -->
      <slot :name="$slots.dropdownicon ? 'dropdownicon' : 'triggericon'" :class="base.cx('dropdownIcon')">
        <!-- eslint-disable-next-line vue/require-component-is -- static `is` compiles to resolveDynamicComponent (verified); a literal `:is` is rewritten back by vue/no-useless-v-bind; revisit in phase 3 -->
        <component :is="ChevronDownIcon" :class="base.cx('dropdownIcon')" v-bind="base.ptm('dropdownIcon')" />
      </slot>
    </div>
    <Portal :append-to="appendTo">
      <transition name="p-anchored-overlay" v-bind="base.ptm('transition')" @enter="onOverlayEnter" @after-enter="onOverlayAfterEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave">
        <div v-if="overlayVisible" :ref="overlayRef" :class="[base.cx('panel'), panelClass]" v-bind="{ ...panelProps, ...base.ptm('panel') }" @click="onOverlayClick" @keydown="onOverlayKeydown">
          <span
            ref="firstHiddenFocusableElementOnOverlay"
            role="presentation"
            class="p-hidden-accessible p-hidden-focusable"
            :tabindex="0"
            v-bind="base.ptm('hiddenFirstFocusableEl')"
            :data-p-hidden-accessible="true"
            :data-p-hidden-focusable="true"
            @focus="onFirstHiddenFocus"
          />
          <slot name="header" :value="d_value" :options="options" />
          <div :class="base.cx('treeContainer')" :style="{ 'max-height': scrollHeight }" v-bind="base.ptm('treeContainer')">
            <TSTree
              v-if="options && options.length > 0"
              :id="listId"
              ref="tree"
              :value="options"
              :selection-mode="selectionMode"
              :loading="loading"
              :loading-icon="loadingIcon"
              :loading-mode="loadingMode"
              :filter="filter"
              :filter-by="filterBy"
              :filter-mode="filterMode"
              :filter-placeholder="filterPlaceholder"
              :filter-locale="filterLocale"
              :selection-keys="d_value"
              :expanded-keys="d_expandedKeys"
              :meta-key-selection="metaKeySelection"
              :level="0"
              :unstyled="unstyled"
              :pt="base.ptm('pcTree')"
              @update:selection-keys="onSelectionChange"
              @update:expanded-keys="onNodeToggle"
              @node-expand="$emit('node-expand', $event)"
              @node-collapse="$emit('node-collapse', $event)"
              @node-select="onNodeSelect"
              @node-unselect="onNodeUnselect"
              @filter="$emit('filter', $event)"
              @click.stop
            >
              <template v-if="$slots.option" #default="optionSlotProps">
                <slot name="option" :node="optionSlotProps.node" :expanded="optionSlotProps.expanded" :selected="optionSlotProps.selected" />
              </template>
              <template v-if="$slots.itemtoggleicon" #toggleicon="iconSlotProps">
                <slot name="itemtoggleicon" :node="iconSlotProps.node" :expanded="iconSlotProps.expanded" :class="iconSlotProps.class" />
              </template>
              <!-- TODO: itemtogglericon deprecated since v4.0 -->
              <template v-else-if="$slots.itemtogglericon" #togglericon="iconSlotProps">
                <slot name="itemtogglericon" :node="iconSlotProps.node" :expanded="iconSlotProps.expanded" :class="iconSlotProps.class" />
              </template>
              <template v-if="$slots.itemcheckboxicon" #checkboxicon="iconSlotProps">
                <slot name="itemcheckboxicon" :checked="iconSlotProps.checked" :partialChecked="iconSlotProps.partialChecked" :class="iconSlotProps.class" />
              </template>
            </TSTree>
            <div v-if="emptyOptions && !loading" :class="base.cx('emptyMessage')" v-bind="base.ptm('emptyMessage')">
              <slot name="empty">
                {{ emptyMessageText }}
              </slot>
            </div>
          </div>
          <slot name="footer" :value="d_value" :options="options" />
          <span
            ref="lastHiddenFocusableElementOnOverlay"
            role="presentation"
            class="p-hidden-accessible p-hidden-focusable"
            :tabindex="0"
            v-bind="base.ptm('hiddenLastFocusableEl')"
            :data-p-hidden-accessible="true"
            :data-p-hidden-focusable="true"
            @focus="onLastHiddenFocus"
          />
        </div>
      </transition>
    </Portal>
  </div>
</template>
