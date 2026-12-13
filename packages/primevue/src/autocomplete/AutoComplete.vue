<script setup lang="ts">
import type { HintedString } from '@primevue/core'
import type { PropType } from 'vue'
import { cn } from '@primeuix/utils'
import { absolutePosition, addStyle, findSingle, focus, getOuterWidth, isTouchDevice, relativePosition } from '@primeuix/utils/dom'
import { equals, findLastIndex, isEmpty, isNotEmpty, resolveFieldData } from '@primeuix/utils/object'
import { ZIndex } from '@primeuix/utils/zindex'
import { baseComponentProps } from '@primevue/core/usebase'
import { baseEditableHolderProps } from '@primevue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@primevue/core/usebaseinput'
import { ConnectedOverlayScrollHandler } from '@primevue/core/utils'
import ChevronDownIcon from '@primevue/icons/chevrondown'
import SpinnerIcon from '@primevue/icons/spinner'
import TimesIcon from '@primevue/icons/times'
import AutoCompleteStyle from 'primevue/autocomplete/style'
import Chip from 'primevue/chip'
import InputText from 'primevue/inputtext'
import OverlayEventBus from 'primevue/overlayeventbus'
import Portal from 'primevue/portal'
import vRipple from 'primevue/ripple'
import VirtualScroller from 'primevue/virtualscroller'
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, provide, ref, watch } from 'vue'

defineOptions({
  name: 'AutoComplete',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
  // BaseAutoComplete.vue props (verbatim — <script setup> has no props inheritance)
  suggestions: {
    type: Array,
    default: null,
  },
  optionLabel: null,
  optionDisabled: null,
  optionGroupLabel: null,
  optionGroupChildren: null,
  scrollHeight: {
    type: String,
    default: '14rem',
  },
  dropdown: {
    type: Boolean,
    default: false,
  },
  dropdownMode: {
    type: String,
    default: 'blank',
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  placeholder: {
    type: String,
    default: null,
  },
  dataKey: {
    type: String,
    default: null,
  },
  minLength: {
    type: Number,
    default: 1,
  },
  delay: {
    type: Number,
    default: 300,
  },
  appendTo: {
    type: [String, Object] as PropType<HintedString<'body' | 'self'> | HTMLElement>,
    default: 'body',
  },
  forceSelection: {
    type: Boolean,
    default: false,
  },
  completeOnFocus: {
    type: Boolean,
    default: false,
  },
  showClear: {
    type: Boolean,
    default: false,
  },
  inputId: {
    type: String,
    default: null,
  },
  inputStyle: {
    type: Object,
    default: null,
  },
  inputClass: {
    type: [String, Object],
    default: null,
  },
  panelStyle: {
    type: Object,
    default: null,
  },
  panelClass: {
    type: [String, Object],
    default: null,
  },
  overlayStyle: {
    type: Object,
    default: null,
  },
  overlayClass: {
    type: [String, Object],
    default: null,
  },
  dropdownIcon: {
    type: String,
    default: null,
  },
  dropdownClass: {
    type: [String, Object],
    default: null,
  },
  loader: {
    type: String,
    default: null,
  },
  loadingIcon: {
    type: String,
    default: null,
  },
  removeTokenIcon: {
    type: String,
    default: null,
  },
  chipIcon: {
    type: String,
    default: null,
  },
  virtualScrollerOptions: {
    type: Object,
    default: null,
  },
  autoOptionFocus: {
    type: Boolean,
    default: false,
  },
  selectOnFocus: {
    type: Boolean,
    default: false,
  },
  focusOnHover: {
    type: Boolean,
    default: true,
  },
  searchLocale: {
    type: String,
    default: undefined,
  },
  searchMessage: {
    type: String,
    default: null,
  },
  selectionMessage: {
    type: String,
    default: null,
  },
  emptySelectionMessage: {
    type: String,
    default: null,
  },
  emptySearchMessage: {
    type: String,
    default: null,
  },
  showEmptyMessage: {
    type: Boolean,
    default: true,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
  typeahead: {
    type: Boolean,
    default: true,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
  ariaLabelledby: {
    type: String,
    default: null,
  },
})

const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'change',
  'focus',
  'blur',
  'item-select',
  'item-unselect',
  'option-select',
  'option-unselect',
  'dropdown-click',
  'clear',
  'complete',
  'before-show',
  'before-hide',
  'show',
  'hide',
])

// Mirrors the original's `data()` state.
const clicked = ref(false)
const focused = ref(false)
const focusedOptionIndex = ref(-1)
const focusedMultipleOptionIndex = ref(-1)
const overlayVisible = ref(false)
const searching = ref(false)

// The original's instance-level (non-reactive) options — per-instance closure state.
let outsideClickListener: any = null
let resizeListener: any = null
let scrollHandler: any = null
let overlay: any = null
let list: any = null
let virtualScroller: any = null
let searchTimeout: any = null
let dirty = false
let startRangeIndex = -1

// Template refs: the focusable input (an InputText component in single mode, a
// native <input> in multiple mode — the original's $refs.focusInput either way),
// the multiple-mode chip container (the original's $refs.multiContainer), the
// dropdown button (the original's $refs.dropdownButton) and the root (the
// original's $refs.container — also stands in for `this.$el`, the same root element).
const container = ref<HTMLElement | null>(null)
const focusInput = ref<any>(null)
const multiContainer = ref<HTMLElement | null>(null)
const dropdownButton = ref<HTMLElement | null>(null)

// Style callbacks read $invalid/$variant/$filled/$fluid/focused/overlayVisible/
// inputValue/isClearIconVisible/focusedMultipleOptionIndex/focusedOptionIndex/
// isSelected/getOptionIndex/isOptionDisabled through the facade; the exposed
// object is filled AFTER the computeds (lazy trap reads).
const styleExposed: Record<string, any> = {}

const base = useBaseInput(props, {
  style: AutoCompleteStyle,
  exposed: styleExposed,
})

// Provide $pcAutoComplete and $parentInstance (mirroring BaseAutoComplete's provide topology)
provide('$pcAutoComplete', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { d_value, $filled, writeValue, $id, $formName, $fluid } = base

const visibleOptions = computed(() => {
  return props.optionGroupLabel
    ? flatOptions(props.suggestions)
    : props.suggestions || []
})
const inputValue = computed(() => {
  if ($filled.value) {
    if (typeof d_value.value === 'object') {
      const label = getOptionLabel(d_value.value)

      return label ?? d_value.value
    }
    else {
      return d_value.value
    }
  }
  else {
    return ''
  }
})
// @deprecated use $filled instead.
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- deprecated computed on the Options API original instance (kept for API parity)
const hasSelectedOption = computed(() => $filled.value)
const equalityKey = computed(() => {
  // @todo: The 'optionValue' properties can be added.
  return props.dataKey
})
const searchMessageText = computed(() => props.searchMessage || base.hostInstance.$primevue.config.locale.searchMessage || '')
const emptySearchMessageText = computed(() => props.emptySearchMessage || base.hostInstance.$primevue.config.locale.emptySearchMessage || '')
const searchResultMessageText = computed(() => {
  return isNotEmpty(visibleOptions.value) && overlayVisible.value
    ? searchMessageText.value.replaceAll('{0}', visibleOptions.value.length)
    : emptySearchMessageText.value
})
const selectionMessageText = computed(() => props.selectionMessage || base.hostInstance.$primevue.config.locale.selectionMessage || '')
const emptySelectionMessageText = computed(() => props.emptySelectionMessage || base.hostInstance.$primevue.config.locale.emptySelectionMessage || '')
const selectedMessageText = computed(() => {
  return $filled.value
    ? selectionMessageText.value.replaceAll('{0}', props.multiple ? d_value.value.length : '1')
    : emptySelectionMessageText.value
})
const listAriaLabel = computed(() => base.hostInstance.$primevue.config.locale.aria ? base.hostInstance.$primevue.config.locale.aria.listLabel : undefined)
const focusedOptionId = computed(() => {
  return focusedOptionIndex.value !== -1
    ? `${$id.value}_${focusedOptionIndex.value}`
    : null
})
const focusedMultipleOptionId = computed(() => {
  return focusedMultipleOptionIndex.value !== -1
    ? `${$id.value}_multiple_option_${focusedMultipleOptionIndex.value}`
    : null
})
const isClearIconVisible = computed(() => {
  return props.showClear && $filled.value && !props.disabled && !props.loading
})
const ariaSetSize = computed(() => visibleOptions.value.filter((option: any) => !isOptionGroup(option)).length)
const virtualScrollerDisabled = computed(() => !props.virtualScrollerOptions)
const panelId = computed(() => `${$id.value}_panel`)
const containerDataP = computed(() => {
  return cn({
    fluid: base.$fluid.value,
  })
})
const overlayDataP = computed(() => {
  return cn({
    [`portal-${props.appendTo}`]: `portal-${props.appendTo}`,
  })
})
const inputMultipleDataP = computed(() => {
  return cn({
    invalid: base.$invalid.value,
    disabled: props.disabled,
    focus: focused.value,
    fluid: base.$fluid.value,
    filled: base.$variant.value === 'filled',
    empty: !$filled.value,
    [props.size]: props.size,
  })
})

Object.assign(styleExposed, {
  $invalid: base.$invalid,
  $variant: base.$variant,
  $filled: base.$filled,
  $fluid: base.$fluid,
  focused,
  overlayVisible,
  inputValue,
  isClearIconVisible,
  focusedMultipleOptionIndex,
  focusedOptionIndex,
  isSelected,
  getOptionIndex,
  isOptionDisabled,
})

watch(() => props.suggestions, () => {
  if (searching.value) {
    show()
    focusedOptionIndex.value = overlayVisible.value && props.autoOptionFocus
      ? findFirstFocusedOptionIndex()
      : -1
    searching.value = false
    !props.showEmptyMessage && visibleOptions.value.length === 0 && hide()
  }

  autoUpdateModel()
})

onMounted(() => {
  autoUpdateModel()
})

onUpdated(() => {
  if (overlayVisible.value) {
    alignOverlay()
  }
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

function getOptionIndex(index: any, fn: any) {
  return virtualScrollerDisabled.value
    ? index
    : fn && fn(index).index
}

function getOptionLabel(option: any) {
  return props.optionLabel
    ? resolveFieldData(option, props.optionLabel)
    : option
}

function getOptionValue(option: any) {
  return option // TODO: The 'optionValue' properties can be added.
}

function getOptionRenderKey(option: any, index: any) {
  return `${props.dataKey
    ? resolveFieldData(option, props.dataKey)
    : getOptionLabel(option)}_${index}`
}

function getPTOptions(option: any, itemOptions: any, index: any, key: string) {
  return base.ptm(key, {
    context: {
      option,
      index,
      selected: isSelected(option),
      focused: focusedOptionIndex.value === getOptionIndex(index, itemOptions),
      disabled: isOptionDisabled(option),
    },
  })
}

function isOptionDisabled(option: any) {
  return props.optionDisabled
    ? resolveFieldData(option, props.optionDisabled)
    : false
}

function isOptionGroup(option: any) {
  return props.optionGroupLabel && option.optionGroup && option.group
}

function getOptionGroupLabel(optionGroup: any) {
  return resolveFieldData(optionGroup, props.optionGroupLabel)
}

function getOptionGroupChildren(optionGroup: any) {
  return resolveFieldData(optionGroup, props.optionGroupChildren)
}

function getAriaPosInset(index: any) {
  return (props.optionGroupLabel
    ? index - visibleOptions.value.slice(0, index).filter((option: any) => isOptionGroup(option)).length
    : index) + 1
}

function show(isFocus?: boolean) {
  emit('before-show')
  dirty = true
  overlayVisible.value = true
  focusedOptionIndex.value = focusedOptionIndex.value !== -1
    ? focusedOptionIndex.value
    : props.autoOptionFocus
      ? findFirstFocusedOptionIndex()
      : -1
  isFocus && focus(props.multiple ? focusInput.value : focusInput.value.$el)
}

function hide(isFocus?: boolean) {
  const _hide = () => {
    emit('before-hide')
    dirty = !!isFocus
    overlayVisible.value = false
    clicked.value = false
    focusedOptionIndex.value = -1

    isFocus && focus(props.multiple ? focusInput.value : focusInput.value?.$el)
  }

  setTimeout(() => {
    _hide()
  }, 0) // For ScreenReaders
}

function onFocus(event: any) {
  if (props.disabled) {
    // For ScreenReaders
    return
  }

  if (!dirty && props.completeOnFocus) {
    search(event, event.target.value, 'focus')
  }

  dirty = true
  focused.value = true

  if (overlayVisible.value) {
    focusedOptionIndex.value = focusedOptionIndex.value !== -1
      ? focusedOptionIndex.value
      : overlayVisible.value && props.autoOptionFocus
        ? findFirstFocusedOptionIndex()
        : -1
    scrollInView(focusedOptionIndex.value)
  }

  emit('focus', event)
}

function onBlur(event: any) {
  dirty = false
  focused.value = false
  focusedOptionIndex.value = -1
  emit('blur', event)
  base.formField.value.onBlur?.()
}

function onKeyDown(event: any) {
  if (props.disabled) {
    event.preventDefault()

    return
  }

  switch (event.code) {
    case 'ArrowDown':
      onArrowDownKey(event)
      break

    case 'ArrowUp':
      onArrowUpKey(event)
      break

    case 'ArrowLeft':
      onArrowLeftKey(event)
      break

    case 'ArrowRight':
      onArrowRightKey(event)
      break

    case 'Home':
      onHomeKey(event)
      break

    case 'End':
      onEndKey(event)
      break

    case 'PageDown':
      onPageDownKey(event)
      break

    case 'PageUp':
      onPageUpKey(event)
      break

    case 'Enter':
    case 'NumpadEnter':
      onEnterKey(event)
      break

    case 'Space':
      onSpaceKey(event)
      break

    case 'Escape':
      onEscapeKey(event)
      break

    case 'Tab':
      onTabKey(event)
      break

    case 'ShiftLeft':
    case 'ShiftRight':
      onShiftKey(event)
      break

    case 'Backspace':
      onBackspaceKey(event)
      break

    default:
      break
  }

  clicked.value = false
}

function onInput(event: any) {
  if (props.typeahead) {
    if (searchTimeout) {
      clearTimeout(searchTimeout)
    }

    const query = event.target.value

    if (!props.multiple) {
      updateModel(event, query)
    }

    if (query.length === 0) {
      searching.value = false
      hide()
      emit('clear')
    }
    else {
      if (query.length >= props.minLength) {
        focusedOptionIndex.value = -1

        searchTimeout = setTimeout(() => {
          search(event, query, 'input')
        }, props.delay)
      }
      else {
        searching.value = false
        hide()
      }
    }
  }
}

function onChange(event: any) {
  if (props.forceSelection) {
    let valid = false

    // when forceSelection is on, prevent called twice onOptionSelect()
    if (visibleOptions.value && !props.multiple) {
      const value = props.multiple ? focusInput.value.value : focusInput.value?.$el?.value
      const matchedValue = visibleOptions.value.find((option: any) => isOptionMatched(option, value || ''))

      if (matchedValue !== undefined) {
        valid = true
        !isSelected(matchedValue) && onOptionSelect(event, matchedValue)
      }
    }

    if (!valid) {
      if (props.multiple) {
        focusInput.value.value = ''
      }
      else {
        const inputEl = focusInput.value?.$el
        inputEl && (inputEl.value = '')
      }
      emit('clear')
      !props.multiple && updateModel(event, null)
    }
  }
}

function onMultipleContainerFocus() {
  if (props.disabled) {
    // For ScreenReaders
    return
  }

  focused.value = true
}

function onMultipleContainerBlur() {
  focusedMultipleOptionIndex.value = -1
  focused.value = false
}

function onMultipleContainerKeyDown(event: any) {
  if (props.disabled) {
    event.preventDefault()

    return
  }

  switch (event.code) {
    case 'ArrowLeft':
      onArrowLeftKeyOnMultiple(event)
      break

    case 'ArrowRight':
      onArrowRightKeyOnMultiple(event)
      break

    case 'Backspace':
      onBackspaceKeyOnMultiple(event)
      break

    default:
      break
  }
}

function onContainerClick(event: any) {
  clicked.value = true

  if (props.disabled || searching.value || props.loading || isDropdownClicked(event)) {
    return
  }

  if (!overlay || !overlay.contains(event.target)) {
    focus(props.multiple ? focusInput.value : focusInput.value.$el)
  }
}

function onDropdownClick(event: any) {
  let query

  if (overlayVisible.value) {
    hide(true)
  }
  else {
    const target = props.multiple ? focusInput.value : focusInput.value.$el

    focus(target)
    query = target.value

    if (props.dropdownMode === 'blank')
      search(event, '', 'dropdown')
    else if (props.dropdownMode === 'current')
      search(event, query, 'dropdown')
  }

  emit('dropdown-click', { originalEvent: event, query })
}

function onOptionSelect(event: any, option: any, isHide = true) {
  const value = getOptionValue(option)

  if (props.multiple) {
    focusInput.value.value = ''

    if (!isSelected(option)) {
      updateModel(event, [
        ...(d_value.value || []),
        value,
      ])
    }
  }
  else {
    updateModel(event, value)
  }

  emit('item-select', { originalEvent: event, value: option })
  emit('option-select', { originalEvent: event, value: option })

  isHide && hide(true)
}

function onOptionMouseMove(event: any, index: any) {
  if (props.focusOnHover) {
    changeFocusedOptionIndex(event, index)
  }
}

function onOptionSelectRange(event: any, start = -1, end = -1) {
  start === -1 && (start = findNearestSelectedOptionIndex(end, true))
  end === -1 && (end = findNearestSelectedOptionIndex(start))

  if (start !== -1 && end !== -1) {
    const rangeStart = Math.min(start, end)
    const rangeEnd = Math.max(start, end)
    const value = visibleOptions.value
      .slice(rangeStart, rangeEnd + 1)
      .filter((option: any) => isValidOption(option))
      .filter((option: any) => !isSelected(option))
      .map((option: any) => getOptionValue(option))

    updateModel(event, [
      ...(d_value.value || []),
      ...value,
    ])
  }
}

function onClearClick(event: any) {
  updateModel(event, null)
  emit('clear')
}

function onOverlayClick(event: any) {
  OverlayEventBus.emit('overlay-click', {
    originalEvent: event,
    target: container.value,
  })
}

function onOverlayKeyDown(event: any) {
  switch (event.code) {
    case 'Escape':
      onEscapeKey(event)
      break

    default:
      break
  }
}

function onArrowDownKey(event: any) {
  if (!overlayVisible.value) {
    return
  }

  const optionIndex = focusedOptionIndex.value !== -1
    ? findNextOptionIndex(focusedOptionIndex.value)
    : clicked.value
      ? findFirstOptionIndex()
      : findFirstFocusedOptionIndex()

  if (props.multiple && event.shiftKey) {
    onOptionSelectRange(event, startRangeIndex, optionIndex)
  }

  changeFocusedOptionIndex(event, optionIndex)

  event.preventDefault()
}

function onArrowUpKey(event: any) {
  if (!overlayVisible.value) {
    return
  }

  if (event.altKey) {
    if (focusedOptionIndex.value !== -1) {
      onOptionSelect(event, visibleOptions.value[focusedOptionIndex.value])
    }

    overlayVisible.value && hide()
    event.preventDefault()
  }
  else {
    const optionIndex = focusedOptionIndex.value !== -1
      ? findPrevOptionIndex(focusedOptionIndex.value)
      : clicked.value
        ? findLastOptionIndex()
        : findLastFocusedOptionIndex()

    if (props.multiple && event.shiftKey) {
      onOptionSelectRange(event, optionIndex, startRangeIndex)
    }

    changeFocusedOptionIndex(event, optionIndex)

    event.preventDefault()
  }
}

function onArrowLeftKey(event: any) {
  const target = event.currentTarget

  focusedOptionIndex.value = -1

  if (props.multiple) {
    if (isEmpty(target.value) && $filled.value) {
      focus(multiContainer.value!)
      focusedMultipleOptionIndex.value = d_value.value.length
    }
    else {
      event.stopPropagation() // To prevent onArrowLeftKeyOnMultiple method
    }
  }
}

function onArrowRightKey(event: any) {
  focusedOptionIndex.value = -1

  props.multiple && event.stopPropagation() // To prevent onArrowRightKeyOnMultiple method
}

function onHomeKey(event: any) {
  const { currentTarget } = event
  const len = currentTarget.value.length
  const metaKey = event.metaKey || event.ctrlKey
  const optionIndex = findFirstOptionIndex()

  if (props.multiple && event.shiftKey && metaKey) {
    onOptionSelectRange(event, optionIndex, startRangeIndex)
  }

  currentTarget.setSelectionRange(0, event.shiftKey ? len : 0)
  focusedOptionIndex.value = -1

  event.preventDefault()
}

function onEndKey(event: any) {
  const { currentTarget } = event
  const len = currentTarget.value.length
  const metaKey = event.metaKey || event.ctrlKey
  const optionIndex = findLastOptionIndex()

  if (props.multiple && event.shiftKey && metaKey) {
    onOptionSelectRange(event, startRangeIndex, optionIndex)
  }

  currentTarget.setSelectionRange(event.shiftKey ? 0 : len, len)
  focusedOptionIndex.value = -1

  event.preventDefault()
}

function onPageUpKey(event: any) {
  scrollInView(0)
  event.preventDefault()
}

function onPageDownKey(event: any) {
  scrollInView(visibleOptions.value.length - 1)
  event.preventDefault()
}

function onEnterKey(event: any) {
  if (!props.typeahead) {
    if (props.multiple) {
      if (event.target.value.trim()) {
        updateModel(event, [
          ...(d_value.value || []),
          event.target.value.trim(),
        ])
        focusInput.value.value = ''
      }

      event.preventDefault()
    }
  }
  else {
    if (!overlayVisible.value) {
      focusedOptionIndex.value = -1 // reset
      onArrowDownKey(event)
    }
    else {
      if (focusedOptionIndex.value !== -1) {
        if (props.multiple && event.shiftKey) {
          onOptionSelectRange(event, focusedOptionIndex.value)
        }
        else {
          onOptionSelect(event, visibleOptions.value[focusedOptionIndex.value])
        }

        event.preventDefault()
      }

      hide()
    }
  }
}

function onSpaceKey(event: any) {
  if (!props.autoOptionFocus && focusedOptionIndex.value !== -1) {
    onEnterKey(event)
  }
}

function onEscapeKey(event: any) {
  overlayVisible.value && hide(true)
  event.preventDefault()
}

function onTabKey(event: any) {
  if (focusedOptionIndex.value !== -1) {
    onOptionSelect(event, visibleOptions.value[focusedOptionIndex.value])
  }

  overlayVisible.value && hide()
}

function onShiftKey() {
  startRangeIndex = focusedOptionIndex.value
}

function onBackspaceKey(event: any) {
  if (props.multiple) {
    if (isNotEmpty(d_value.value) && !focusInput.value.value) {
      const removedValue = d_value.value[d_value.value.length - 1]
      const newValue = d_value.value.slice(0, -1)

      writeValue(newValue, event)
      emit('item-unselect', { originalEvent: event, value: removedValue })
      emit('option-unselect', { originalEvent: event, value: removedValue })
    }

    event.stopPropagation() // To prevent onBackspaceKeyOnMultiple method
  }
}

function onArrowLeftKeyOnMultiple() {
  focusedMultipleOptionIndex.value = focusedMultipleOptionIndex.value < 1
    ? 0
    : focusedMultipleOptionIndex.value - 1
}

function onArrowRightKeyOnMultiple() {
  focusedMultipleOptionIndex.value++

  if (focusedMultipleOptionIndex.value > d_value.value.length - 1) {
    focusedMultipleOptionIndex.value = -1
    focus(focusInput.value)
  }
}

function onBackspaceKeyOnMultiple(event: any) {
  if (focusedMultipleOptionIndex.value !== -1) {
    removeOption(event, focusedMultipleOptionIndex.value)
  }
}

function onOverlayEnter(el: any) {
  ZIndex.set('overlay', el, base.hostInstance.$primevue.config.zIndex.overlay)

  addStyle(el, { position: 'absolute', top: '0' })
  alignOverlay()

  // Issue: #7508
  base.$attrSelector && el.setAttribute(base.$attrSelector, '')
}

function onOverlayAfterEnter() {
  bindOutsideClickListener()
  bindScrollListener()
  bindResizeListener()

  emit('show')
}

function onOverlayLeave(el: any) {
  el.style.pointerEvents = 'none'
  unbindOutsideClickListener()
  unbindScrollListener()
  unbindResizeListener()

  emit('hide')
  overlay = null
}

function onOverlayAfterLeave(el: any) {
  ZIndex.clear(el)
}

function alignOverlay() {
  const target = props.multiple ? multiContainer.value : focusInput.value.$el

  if (props.appendTo === 'self') {
    relativePosition(overlay, target)
  }
  else {
    overlay.style.minWidth = `${getOuterWidth(target)}px`
    absolutePosition(overlay, target)
  }
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: any) => {
      if (overlayVisible.value && overlay && isOutsideClicked(event)) {
        hide()
      }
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

function isOutsideClicked(event: any) {
  return !overlay.contains(event.target) && !isInputClicked(event) && !isDropdownClicked(event)
}

function isInputClicked(event: any) {
  if (props.multiple)
    return event.target === multiContainer.value || multiContainer.value!.contains(event.target)
  else return event.target === focusInput.value.$el
}

function isDropdownClicked(event: any) {
  return dropdownButton.value
    ? event.target === dropdownButton.value || dropdownButton.value.contains(event.target)
    : false
}

function isOptionMatched(option: any, value: any) {
  return isValidOption(option) && getOptionLabel(option)?.toLocaleLowerCase(props.searchLocale) === value.toLocaleLowerCase(props.searchLocale)
}

function isValidOption(option: any) {
  return isNotEmpty(option) && !(isOptionDisabled(option) || isOptionGroup(option))
}

function isValidSelectedOption(option: any) {
  return isValidOption(option) && isSelected(option)
}

function isEquals(value1: any, value2: any) {
  return equals(value1, value2, equalityKey.value)
}

function isSelected(option: any) {
  const optionValue = getOptionValue(option)

  return props.multiple
    ? (d_value.value || []).some((value: any) => isEquals(value, optionValue))
    : isEquals(d_value.value, getOptionValue(option))
}

function findFirstOptionIndex() {
  return visibleOptions.value.findIndex((option: any) => isValidOption(option))
}

function findLastOptionIndex() {
  return findLastIndex(visibleOptions.value, (option: any) => isValidOption(option))
}

function findNextOptionIndex(index: any) {
  const matchedOptionIndex = index < visibleOptions.value.length - 1
    ? visibleOptions.value.slice(index + 1).findIndex((option: any) => isValidOption(option))
    : -1

  return matchedOptionIndex > -1
    ? matchedOptionIndex + index + 1
    : index
}

function findPrevOptionIndex(index: any) {
  const matchedOptionIndex = index > 0
    ? findLastIndex(visibleOptions.value.slice(0, index), (option: any) => isValidOption(option))
    : -1

  return matchedOptionIndex > -1
    ? matchedOptionIndex
    : index
}

function findSelectedOptionIndex() {
  return $filled.value
    ? visibleOptions.value.findIndex((option: any) => isValidSelectedOption(option))
    : -1
}

function findFirstFocusedOptionIndex() {
  const selectedIndex = findSelectedOptionIndex()

  return selectedIndex < 0
    ? findFirstOptionIndex()
    : selectedIndex
}

function findLastFocusedOptionIndex() {
  const selectedIndex = findSelectedOptionIndex()

  return selectedIndex < 0
    ? findLastOptionIndex()
    : selectedIndex
}

function search(event: any, query: any, source: any) {
  // allow empty string but not undefined or null
  if (query === undefined || query === null) {
    return
  }

  // do not search blank values on input change
  if (source === 'input' && query.trim().length === 0) {
    return
  }

  searching.value = true
  emit('complete', { originalEvent: event, query })
}

function removeOption(event: any, index: any) {
  const removedOption = d_value.value[index]
  const value = d_value.value.filter((_: any, i: any) => i !== index).map((option: any) => getOptionValue(option))

  updateModel(event, value)
  emit('item-unselect', { originalEvent: event, value: removedOption })
  emit('option-unselect', { originalEvent: event, value: removedOption })
  dirty = true
  focus(props.multiple ? focusInput.value : focusInput.value.$el)
}

function changeFocusedOptionIndex(event: any, index: any) {
  if (focusedOptionIndex.value !== index) {
    focusedOptionIndex.value = index
    scrollInView()

    if (props.selectOnFocus) {
      onOptionSelect(event, visibleOptions.value[index], false)
    }
  }
}

function scrollInView(index = -1) {
  nextTick(() => {
    const id = index !== -1
      ? `${$id.value}_${index}`
      : focusedOptionId.value
    const element = findSingle(list, `li[id="${id}"]`)

    if (element) {
      element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' })
    }
    else if (!virtualScrollerDisabled.value) {
      virtualScroller && virtualScroller.scrollToIndex(index !== -1
        ? index
        : focusedOptionIndex.value)
    }
  })
}

function autoUpdateModel() {
  if (props.selectOnFocus && props.autoOptionFocus && !$filled.value) {
    focusedOptionIndex.value = findFirstFocusedOptionIndex()
    onOptionSelect(null, visibleOptions.value[focusedOptionIndex.value], false)
  }
}

function updateModel(event: any, value: any) {
  writeValue(value, event)
  emit('change', { originalEvent: event, value })
}

function flatOptions(options: any) {
  return (options || []).reduce((result: any, option: any, index: any) => {
    result.push({ optionGroup: option, group: true, index })

    const optionGroupChildren = getOptionGroupChildren(option)

    optionGroupChildren && optionGroupChildren.forEach((o: any) => result.push(o))

    return result
  }, [])
}

function overlayRef(el: any) {
  overlay = el
}

function listRef(el: any, contentRef: any) {
  list = el
  contentRef && contentRef(el) // For VirtualScroller
}

function virtualScrollerRef(el: any) {
  virtualScroller = el
}

function findNextSelectedOptionIndex(index: any) {
  const matchedOptionIndex = $filled.value && index < visibleOptions.value.length - 1
    ? visibleOptions.value.slice(index + 1).findIndex((option: any) => isValidSelectedOption(option))
    : -1

  return matchedOptionIndex > -1
    ? matchedOptionIndex + index + 1
    : -1
}

function findPrevSelectedOptionIndex(index: any) {
  const matchedOptionIndex = $filled.value && index > 0
    ? findLastIndex(visibleOptions.value.slice(0, index), (option: any) => isValidSelectedOption(option))
    : -1

  return matchedOptionIndex > -1
    ? matchedOptionIndex
    : -1
}

function findNearestSelectedOptionIndex(index: any, firstCheckUp = false) {
  let matchedOptionIndex = -1

  if ($filled.value) {
    if (firstCheckUp) {
      matchedOptionIndex = findPrevSelectedOptionIndex(index)
      matchedOptionIndex = matchedOptionIndex === -1
        ? findNextSelectedOptionIndex(index)
        : matchedOptionIndex
    }
    else {
      matchedOptionIndex = findNextSelectedOptionIndex(index)
      matchedOptionIndex = matchedOptionIndex === -1
        ? findPrevSelectedOptionIndex(index)
        : matchedOptionIndex
    }
  }

  return matchedOptionIndex > -1
    ? matchedOptionIndex
    : index
}
</script>

<template>
  <div ref="container" :class="base.cx('root')" :style="base.sx('root')" :data-p="containerDataP" v-bind="base.ptmi('root')" @click="onContainerClick">
    <InputText
      v-if="!multiple"
      :id="inputId"
      ref="focusInput"
      type="text"
      :name="$formName"
      :class="[base.cx('pcInputText'), inputClass]"
      :style="inputStyle"
      :default-value="inputValue"
      :placeholder="placeholder"
      :tabindex="!disabled ? tabindex : -1"
      :fluid="$fluid"
      :disabled="disabled"
      :size="size"
      :invalid="invalid"
      :variant="variant"
      autocomplete="off"
      role="combobox"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      aria-haspopup="listbox"
      aria-autocomplete="list"
      :aria-expanded="overlayVisible"
      :aria-controls="overlayVisible ? panelId : undefined"
      :aria-activedescendant="focused ? (focusedOptionId ?? undefined) : undefined"
      :unstyled="unstyled"
      :data-p-has-dropdown="dropdown"
      :pt="base.ptm('pcInputText')"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeyDown"
      @input="onInput"
      @change="onChange"
    />
    <slot v-if="isClearIconVisible" name="clearicon" :class="base.cx('clearIcon')" :clear-callback="onClearClick">
      <TimesIcon :class="[base.cx('clearIcon')]" v-bind="base.ptm('clearIcon')" @click="onClearClick" />
    </slot>
    <ul
      v-if="multiple"
      ref="multiContainer"
      :class="base.cx('inputMultiple')"
      tabindex="-1"
      role="listbox"
      aria-orientation="horizontal"
      :aria-activedescendant="focused ? focusedMultipleOptionId : undefined"
      :data-p-has-dropdown="dropdown"
      :data-p="inputMultipleDataP"
      v-bind="base.ptm('inputMultiple')"
      @focus="onMultipleContainerFocus"
      @blur="onMultipleContainerBlur"
      @keydown="onMultipleContainerKeyDown"
    >
      <li
        v-for="(option, i) of d_value"
        :id="`${$id}_multiple_option_${i}`"
        :key="`${i}_${getOptionLabel(option)}`"
        :class="base.cx('chipItem', { i })"
        role="option"
        :aria-label="getOptionLabel(option)"
        :aria-selected="true"
        :aria-setsize="d_value.length"
        :aria-posinset="i + 1"
        v-bind="base.ptm('chipItem')"
      >
        <slot name="chip" :class="base.cx('pcChip')" :value="option" :index="i" :remove-callback="(event: any) => removeOption(event, i)" v-bind="base.ptm('pcChip')">
          <!-- TODO: removetokenicon and removeTokenIcon  deprecated since v4.0. Use chipicon slot and chipIcon prop -->
          <Chip
            :class="base.cx('pcChip')"
            :label="getOptionLabel(option)"
            :remove-icon="chipIcon || removeTokenIcon"
            removable
            :unstyled="unstyled"
            :data-p-focused="focusedMultipleOptionIndex === i"
            :pt="base.ptm('pcChip')"
            @remove="removeOption($event, i)"
          >
            <template #removeicon>
              <slot :name="$slots.chipicon ? 'chipicon' : 'removetokenicon'" :class="base.cx('chipIcon')" :index="i" :remove-callback="(event: any) => removeOption(event, i)" />
            </template>
          </Chip>
        </slot>
      </li>
      <li :class="base.cx('inputChip')" role="option" v-bind="base.ptm('inputChip')">
        <input
          :id="inputId"
          ref="focusInput"
          type="text"
          :style="inputStyle"
          :class="inputClass"
          :placeholder="placeholder"
          :tabindex="!disabled ? tabindex : -1"
          :disabled="disabled"
          autocomplete="off"
          role="combobox"
          :aria-label="ariaLabel"
          :aria-labelledby="ariaLabelledby"
          aria-haspopup="listbox"
          aria-autocomplete="list"
          :aria-expanded="overlayVisible"
          :aria-controls="`${$id}_list`"
          :aria-activedescendant="focused ? focusedOptionId : undefined"
          :aria-invalid="invalid || undefined"
          v-bind="base.ptm('input')"
          @focus="onFocus"
          @blur="onBlur"
          @keydown="onKeyDown"
          @input="onInput"
          @change="onChange"
        >
      </li>
    </ul>
    <slot v-if="searching || loading" :class="base.cx('loader')" :name="$slots.loader ? 'loader' : 'loadingicon'">
      <i v-if="loader || loadingIcon" class="pi-spin" :class="[base.cx('loader'), loader, loadingIcon]" aria-hidden="true" :data-p-has-dropdown="dropdown" v-bind="base.ptm('loader')" />
      <SpinnerIcon v-else-if="loading" :class="base.cx('loader')" spin aria-hidden="true" :data-p-has-dropdown="dropdown" v-bind="base.ptm('loader')" />
    </slot>
    <slot :name="$slots.dropdown ? 'dropdown' : 'dropdownbutton'" :toggle-callback="(event: any) => onDropdownClick(event)">
      <button
        v-if="dropdown"
        ref="dropdownButton"
        type="button"
        :class="[base.cx('dropdown'), dropdownClass]"
        :disabled="disabled"
        aria-haspopup="listbox"
        :aria-expanded="overlayVisible"
        :aria-controls="panelId"
        v-bind="base.ptm('dropdown')"
        @click="onDropdownClick"
      >
        <slot name="dropdownicon" :class="dropdownIcon">
          <component :is="dropdownIcon ? 'span' : ChevronDownIcon" :class="dropdownIcon" v-bind="base.ptm('dropdownIcon')" />
        </slot>
      </button>
    </slot>
    <span v-if="typeahead" role="status" aria-live="polite" class="p-hidden-accessible" v-bind="base.ptm('hiddenSearchResult')" :data-p-hidden-accessible="true">
      {{ searchResultMessageText }}
    </span>
    <Portal :append-to="appendTo">
      <transition name="p-anchored-overlay" v-bind="base.ptm('transition')" @enter="onOverlayEnter" @after-enter="onOverlayAfterEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave">
        <div
          v-if="overlayVisible"
          :id="panelId"
          :ref="overlayRef"
          :class="[base.cx('overlay'), panelClass, overlayClass]"
          :style="{ ...panelStyle, ...overlayStyle }"
          :data-p="overlayDataP"
          v-bind="base.ptm('overlay')"
          @click="onOverlayClick"
          @keydown="onOverlayKeyDown"
        >
          <slot name="header" :value="d_value" :suggestions="visibleOptions" />
          <div :class="base.cx('listContainer')" :style="{ 'max-height': virtualScrollerDisabled ? scrollHeight : '' }" v-bind="base.ptm('listContainer')">
            <VirtualScroller :ref="virtualScrollerRef" v-bind="virtualScrollerOptions" :style="{ height: scrollHeight }" :items="visibleOptions" :tabindex="-1" :disabled="virtualScrollerDisabled" :pt="base.ptm('virtualScroller')">
              <template #content="{ styleClass, contentRef, items, getItemOptions, contentStyle, itemSize }">
                <ul :id="`${$id}_list`" :ref="(el) => listRef(el, contentRef)" :class="[base.cx('list'), styleClass]" :style="contentStyle" role="listbox" :aria-label="listAriaLabel" v-bind="base.ptm('list')">
                  <template v-for="(option, i) of items" :key="getOptionRenderKey(option, getOptionIndex(i, getItemOptions))">
                    <li
                      v-if="isOptionGroup(option)"
                      :id="`${$id}_${getOptionIndex(i, getItemOptions)}`"
                      :style="{ height: itemSize ? `${itemSize}px` : undefined }"
                      :class="base.cx('optionGroup')"
                      role="option"
                      v-bind="base.ptm('optionGroup')"
                    >
                      <slot name="optiongroup" :option="option.optionGroup" :index="getOptionIndex(i, getItemOptions)">
                        {{ getOptionGroupLabel(option.optionGroup) }}
                      </slot>
                    </li>
                    <li
                      v-else
                      :id="`${$id}_${getOptionIndex(i, getItemOptions)}`"
                      v-ripple
                      :style="{ height: itemSize ? `${itemSize}px` : undefined }"
                      :class="base.cx('option', { option, i, getItemOptions })"
                      role="option"
                      :aria-label="getOptionLabel(option)"
                      :aria-selected="isSelected(option)"
                      :aria-disabled="isOptionDisabled(option)"
                      :aria-setsize="ariaSetSize"
                      :aria-posinset="getAriaPosInset(getOptionIndex(i, getItemOptions))"
                      :data-p-selected="isSelected(option)"
                      :data-p-focused="focusedOptionIndex === getOptionIndex(i, getItemOptions)"
                      :data-p-disabled="isOptionDisabled(option)"
                      v-bind="getPTOptions(option, getItemOptions, i, 'option')"
                      @click="onOptionSelect($event, option)"
                      @mousemove="onOptionMouseMove($event, getOptionIndex(i, getItemOptions))"
                    >
                      <slot name="option" :option="option" :index="getOptionIndex(i, getItemOptions)">
                        {{ getOptionLabel(option) }}
                      </slot>
                    </li>
                  </template>
                  <li v-if="showEmptyMessage && (!items || (items && items.length === 0))" :class="base.cx('emptyMessage')" role="option" v-bind="base.ptm('emptyMessage')">
                    <slot name="empty">
                      {{ searchResultMessageText }}
                    </slot>
                  </li>
                </ul>
              </template>
              <template v-if="$slots.loader" #loader="{ options }">
                <slot name="loader" :options="options" />
              </template>
            </VirtualScroller>
          </div>
          <slot name="footer" :value="d_value" :suggestions="visibleOptions" />
          <span role="status" aria-live="polite" class="p-hidden-accessible" v-bind="base.ptm('hiddenSelectedMessage')" :data-p-hidden-accessible="true">
            {{ selectedMessageText }}
          </span>
        </div>
      </transition>
    </Portal>
  </div>
</template>
