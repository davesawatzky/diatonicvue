<script setup lang="ts">
import type { HintedString } from '@diatonicvue/core'
import type { ComponentPublicInstance, PropType } from 'vue'
import { FilterService } from '@diatonicvue/core/api'
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps } from '@diatonicvue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@diatonicvue/core/usebaseinput'
import { ConnectedOverlayScrollHandler } from '@diatonicvue/core/utils'
import CheckIcon from '@diatonicvue/icons/check'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import SearchIcon from '@diatonicvue/icons/search'
import SpinnerIcon from '@diatonicvue/icons/spinner'
import TimesIcon from '@diatonicvue/icons/times'
import { cn } from 'diatonicuix/utils'
import { absolutePosition, addStyle, findSingle, focus, getFirstFocusableElement, getFocusableElements, getLastFocusableElement, getOuterWidth, isTouchDevice, relativePosition } from 'diatonicuix/utils/dom'
import { equals, findLastIndex, isEmpty, isNotEmpty, isPrintableCharacter, resolveFieldData } from 'diatonicuix/utils/object'
import { ZIndex } from 'diatonicuix/utils/zindex'
import Checkbox from 'diatonicvue/checkbox'
import Chip from 'diatonicvue/chip'
import IconField from 'diatonicvue/iconfield'
import InputIcon from 'diatonicvue/inputicon'
import InputText from 'diatonicvue/inputtext'
import MultiSelectStyle from 'diatonicvue/multiselect/style'
import OverlayEventBus from 'diatonicvue/overlayeventbus'
import Portal from 'diatonicvue/portal'
import vRipple from 'diatonicvue/ripple'
import VirtualScroller from 'diatonicvue/virtualscroller'
import { computed, inject, nextTick, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'

/**
 * The runtime shape of a single options entry. Object options carry their
 * domain fields as `unknown` — they are read back through the optionLabel/
 * optionValue/optionDisabled/optionGroupLabel field accessors, which cross
 * the untyped resolveFieldData boundary. Scalar options (the degenerate
 * `options` case, e.g. `['a', 'b']`) ride the same surface through the
 * props.options `unknown[]` inference, and flatOptions pushes group
 * wrappers shaped `{ optionGroup, group, index }` — also unknown-valued.
 */
type MultiSelectOption = Record<string, unknown>

defineOptions({
  name: 'MultiSelect',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
  // BaseMultiSelect.vue props (verbatim — <script setup> has no props inheritance)
  options: Array,
  optionLabel: null,
  optionValue: null,
  optionDisabled: null,
  optionGroupLabel: null,
  optionGroupChildren: null,
  scrollHeight: {
    type: String,
    default: '14rem',
  },
  placeholder: String,
  inputId: {
    type: String,
    default: null,
  },
  panelClass: {
    type: String,
    default: null,
  },
  panelStyle: {
    type: null,
    default: null,
  },
  overlayClass: {
    type: String,
    default: null,
  },
  overlayStyle: {
    type: null,
    default: null,
  },
  dataKey: null,
  showClear: {
    type: Boolean,
    default: false,
  },
  clearIcon: {
    type: String,
    default: undefined,
  },
  resetFilterOnClear: {
    type: Boolean,
    default: false,
  },
  filter: Boolean,
  filterPlaceholder: String,
  filterLocale: String,
  filterMatchMode: {
    type: String,
    default: 'contains',
  },
  filterFields: {
    type: Array as PropType<string[]>,
    default: null,
  },
  appendTo: {
    type: [String, Object] as PropType<HintedString<'body' | 'self'> | HTMLElement>,
    default: 'body',
  },
  display: {
    type: String,
    default: 'comma',
  },
  selectedItemsLabel: {
    type: String,
    default: null,
  },
  maxSelectedLabels: {
    type: Number,
    default: null,
  },
  selectionLimit: {
    type: Number,
    default: null,
  },
  showToggleAll: {
    type: Boolean,
    default: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  checkboxIcon: {
    type: String,
    default: undefined,
  },
  dropdownIcon: {
    type: String,
    default: undefined,
  },
  filterIcon: {
    type: String,
    default: undefined,
  },
  loadingIcon: {
    type: String,
    default: undefined,
  },
  removeTokenIcon: {
    type: String,
    default: undefined,
  },
  chipIcon: {
    type: String,
    default: undefined,
  },
  selectAll: {
    type: Boolean,
    default: null,
  },
  resetFilterOnHide: {
    type: Boolean,
    default: false,
  },
  virtualScrollerOptions: {
    type: Object,
    default: null,
  },
  autoOptionFocus: {
    type: Boolean,
    default: false,
  },
  autoFilterFocus: {
    type: Boolean,
    default: false,
  },
  focusOnHover: {
    type: Boolean,
    default: true,
  },
  highlightOnSelect: {
    type: Boolean,
    default: false,
  },
  filterMessage: {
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
  emptyFilterMessage: {
    type: String,
    default: null,
  },
  emptyMessage: {
    type: String,
    default: null,
  },
  tabindex: {
    type: Number,
    default: 0,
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
  'before-show',
  'before-hide',
  'show',
  'hide',
  'filter',
  'selectall-change',
])

// Mirrors the original's `data()` state.
const clicked = ref(false)
const focused = ref(false)
const focusedOptionIndex = ref(-1)
const filterValue = ref<string | null>(null)
const overlayVisible = ref(false)

// The original's instance-level (non-reactive) custom options — per-instance closure state.
let outsideClickListener: ((event: Event) => void) | null = null
let scrollHandler: ConnectedOverlayScrollHandler | null = null
let resizeListener: (() => void) | null = null
let overlay: HTMLElement | null = null
let list: HTMLElement | null = null
let virtualScroller: { scrollToIndex: (index: number) => void } | null = null
let startRangeIndex = -1
let searchTimeout: ReturnType<typeof setTimeout> | null = null
let searchValue = ''
const selectOnFocus = false

// Template refs: the hidden focusable input (the original's $refs.focusInput),
// the filter input (the original's $refs.filterInput), the root (the original's
// $refs.container — also stands in for `this.$el`, the same root element) and
// the overlay's hidden focusable sentinels.
const container = ref<HTMLElement | null>(null)
const focusInput = ref<HTMLElement | null>(null)
const filterInput = ref<{ $el: HTMLElement } | null>(null)
const firstHiddenFocusableElementOnOverlay = ref<HTMLElement | null>(null)
const lastHiddenFocusableElementOnOverlay = ref<HTMLElement | null>(null)

// The original's own `$pcFluid` injection (default null — BaseInput injects the
// same key with default undefined; both resolve independently).
const $pcFluid = inject('$pcFluid', null)

// Style callbacks read $invalid/$variant/$filled/$fluid/focused/overlayVisible/
// focusedOptionIndex/label/isSelected/isOptionDisabled/getOptionIndex through
// the facade; the exposed object is filled AFTER the computeds (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseInput(props, {
  style: MultiSelectStyle,
  exposed: styleExposed,
})

// Provide $pcMultiSelect and $parentInstance (mirroring BaseMultiSelect's provide topology)
provide('$pcMultiSelect', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { d_value, $filled, writeValue, $id } = base

const searchFields = computed(() => props.filterFields || [props.optionLabel])
const equalityKey = computed(() => props.optionValue ? null : props.dataKey)
const virtualScrollerDisabled = computed(() => !props.virtualScrollerOptions)
const visibleOptions = computed<MultiSelectOption[]>(() => {
  const options = props.optionGroupLabel
    ? flatOptions(props.options as MultiSelectOption[] | undefined)
    : (props.options as MultiSelectOption[]) || []

  if (filterValue.value) {
    const filteredOptions = FilterService.filter(options, searchFields.value, filterValue.value, props.filterMatchMode, props.filterLocale)

    if (props.optionGroupLabel) {
      const optionGroups = (props.options || []) as MultiSelectOption[]
      const filtered: MultiSelectOption[] = []

      optionGroups.forEach((group) => {
        const groupChildren = getOptionGroupChildren(group)
        const filteredItems = groupChildren.filter((item: MultiSelectOption) => filteredOptions.includes(item))

        if (filteredItems.length > 0) {
          filtered.push({
            ...group,
            [typeof props.optionGroupChildren === 'string'
              ? props.optionGroupChildren
              : 'items']: [...filteredItems],
          })
        }
      })

      return flatOptions(filtered)
    }

    return filteredOptions
  }

  return options
})
const maxSelectionLimitReached = computed(() => props.selectionLimit && d_value.value && d_value.value.length === props.selectionLimit)
const label = computed(() => {
  // TODO: Refactor
  let label: string | undefined

  if (d_value.value && d_value.value.length) {
    if (props.loading && (!props.options || props.options.length === 0)) {
      label = props.placeholder
    }
    else if (isNotEmpty(props.maxSelectedLabels) && d_value.value.length > props.maxSelectedLabels) {
      return getSelectedItemsLabel()
    }
    else {
      label = ''

      for (let i = 0; i < d_value.value.length; i++) {
        if (i !== 0) {
          label += ', '
        }

        label += getLabelByValue(d_value.value[i])
      }
    }
  }
  else {
    label = props.placeholder
  }

  return label
})
const chipSelectedItems = computed(() => isNotEmpty(props.maxSelectedLabels) && d_value.value && d_value.value.length > props.maxSelectedLabels)
const allSelected = computed(() => {
  return props.selectAll !== null
    ? props.selectAll
    : isNotEmpty(visibleOptions.value) && visibleOptions.value.every(option => isOptionGroup(option) || isOptionDisabled(option) || isSelected(option))
})
// @deprecated use $filled instead.
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- deprecated computed on the Options API original instance (kept for API parity)
const hasSelectedOption = computed(() => $filled.value)
const filterMessageText = computed(() => props.filterMessage || base.hostInstance.$diatonicvue.config.locale.searchMessage || '')
const emptyFilterMessageText = computed(() => props.emptyFilterMessage || base.hostInstance.$diatonicvue.config.locale.emptySearchMessage || base.hostInstance.$diatonicvue.config.locale.emptyFilterMessage || '')
const filterResultMessageText = computed(() => {
  return isNotEmpty(visibleOptions.value)
    ? filterMessageText.value.replaceAll('{0}', visibleOptions.value.length)
    : emptyFilterMessageText.value
})
const emptyMessageText = computed(() => props.emptyMessage || base.hostInstance.$diatonicvue.config.locale.emptyMessage || '')
const selectionMessageText = computed(() => props.selectionMessage || base.hostInstance.$diatonicvue.config.locale.selectionMessage || '')
const emptySelectionMessageText = computed(() => props.emptySelectionMessage || base.hostInstance.$diatonicvue.config.locale.emptySelectionMessage || '')
const selectedMessageText = computed(() => {
  return $filled.value
    ? selectionMessageText.value.replaceAll('{0}', d_value.value.length)
    : emptySelectionMessageText.value
})
const focusedOptionId = computed(() => {
  return focusedOptionIndex.value !== -1
    ? `${$id.value}_${focusedOptionIndex.value}`
    : null
})
const ariaSetSize = computed(() => visibleOptions.value.filter(option => !isOptionGroup(option)).length)
const toggleAllAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.aria
    ? base.hostInstance.$diatonicvue.config.locale.aria[allSelected.value ? 'selectAll' : 'unselectAll']
    : undefined
})
const listAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.listLabel : undefined)
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- deprecated computed overridden on the Options API original instance (kept for API parity)
const hasFluid = computed(() => {
  return isEmpty(props.fluid)
    ? !!$pcFluid
    : props.fluid
})
const isClearIconVisible = computed(() => {
  return props.showClear && d_value.value && d_value.value.length && d_value.value != null && isNotEmpty(props.options) && !props.disabled && !props.loading
})
const containerDataP = computed(() => {
  return cn({
    invalid: base.$invalid.value,
    disabled: props.disabled,
    focus: focused.value,
    fluid: base.$fluid.value,
    filled: base.$variant.value === 'filled',
    [props.size]: props.size,
  })
})
const labelDataP = computed(() => {
  return cn({
    'placeholder': label.value === props.placeholder,
    'clearable': props.showClear,
    'disabled': props.disabled,
    [props.size]: props.size,
    'has-chip': props.display === 'chip' && d_value.value && d_value.value.length && (props.maxSelectedLabels
      ? d_value.value.length <= props.maxSelectedLabels
      : true),
    'empty': !props.placeholder && !$filled.value,
  })
})
const dropdownIconDataP = computed(() => {
  return cn({
    [props.size]: props.size,
  })
})
const overlayDataP = computed(() => {
  return cn({
    [`portal-${props.appendTo}`]: `portal-${props.appendTo}`,
  })
})

Object.assign(styleExposed, {
  $invalid: base.$invalid,
  $variant: base.$variant,
  $filled: base.$filled,
  $fluid: base.$fluid,
  focused,
  overlayVisible,
  focusedOptionIndex,
  label,
  isSelected,
  isOptionDisabled,
  getOptionIndex,
})

watch(() => props.options, () => {
  autoUpdateModel()
})

onMounted(() => {
  autoUpdateModel()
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

function getOptionIndex(index: string | number, fn: (index: number) => { index: number }) {
  const itemIndex = index as number

  return virtualScrollerDisabled.value
    ? itemIndex
    : fn && fn(itemIndex).index
}

function getOptionLabel(option: MultiSelectOption) {
  return props.optionLabel
    ? resolveFieldData(option, props.optionLabel)
    : option
}

function getOptionValue(option: MultiSelectOption) {
  return props.optionValue
    ? resolveFieldData(option, props.optionValue)
    : option
}

function getOptionRenderKey(option: MultiSelectOption, index: number) {
  return props.dataKey
    ? resolveFieldData(option, props.dataKey)
    : `${getOptionLabel(option)}_${index}`
}

function getHeaderCheckboxPTOptions(key: string) {
  return base.ptm(key, {
    context: {
      selected: allSelected.value,
    },
  })
}

function getCheckboxPTOptions(option: MultiSelectOption, itemOptions: (index: number) => { index: number }, index: string | number, key: string) {
  return base.ptm(key, {
    context: {
      selected: isSelected(option),
      focused: focusedOptionIndex.value === getOptionIndex(index, itemOptions),
      disabled: isOptionDisabled(option),
    },
  })
}

function isOptionDisabled(option: MultiSelectOption) {
  if (maxSelectionLimitReached.value && !isSelected(option)) {
    return true
  }

  return props.optionDisabled
    ? resolveFieldData(option, props.optionDisabled)
    : false
}

function isOptionGroup(option: MultiSelectOption) {
  return !!(props.optionGroupLabel && option.optionGroup && option.group)
}

function getOptionGroupLabel(optionGroup: MultiSelectOption) {
  return resolveFieldData(optionGroup, props.optionGroupLabel)
}

function getOptionGroupChildren(optionGroup: MultiSelectOption) {
  return resolveFieldData(optionGroup, props.optionGroupChildren)
}

function getAriaPosInset(index: number) {
  return (props.optionGroupLabel
    ? index - visibleOptions.value.slice(0, index).filter(option => isOptionGroup(option)).length
    : index) + 1
}

function show(isFocus?: boolean) {
  emit('before-show')
  overlayVisible.value = true
  focusedOptionIndex.value = focusedOptionIndex.value !== -1
    ? focusedOptionIndex.value
    : props.autoOptionFocus
      ? findFirstFocusedOptionIndex()
      : findSelectedOptionIndex()

  isFocus && focus(focusInput.value!)
}

function hide(isFocus?: boolean) {
  const _hide = () => {
    emit('before-hide')
    overlayVisible.value = false
    clicked.value = false
    focusedOptionIndex.value = -1
    searchValue = ''

    props.resetFilterOnHide && (filterValue.value = null)
    isFocus && focus(focusInput.value!)
  }

  setTimeout(() => {
    _hide()
  }, 0) // For ScreenReaders
}

function onFocus(event: FocusEvent) {
  if (props.disabled) {
    // For ScreenReaders
    return
  }

  focused.value = true

  if (overlayVisible.value) {
    focusedOptionIndex.value = focusedOptionIndex.value !== -1
      ? focusedOptionIndex.value
      : props.autoOptionFocus
        ? findFirstFocusedOptionIndex()
        : findSelectedOptionIndex()
    !props.autoFilterFocus && scrollInView(focusedOptionIndex.value)
  }

  emit('focus', event)
}

function onBlur(event: FocusEvent) {
  clicked.value = false
  focused.value = false
  focusedOptionIndex.value = -1
  searchValue = ''
  emit('blur', event)
  base.formField.value.onBlur?.()
}

function onKeyDown(event: KeyboardEvent) {
  if (props.disabled) {
    event.preventDefault()

    return
  }

  const metaKey = event.metaKey || event.ctrlKey

  switch (event.code) {
    case 'ArrowDown':
      onArrowDownKey(event)
      break

    case 'ArrowUp':
      onArrowUpKey(event)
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
    case 'Space':
      onEnterKey(event)
      break

    case 'Escape':
      onEscapeKey(event)
      break

    case 'Tab':
      onTabKey(event)
      break

    case 'ShiftLeft':
    case 'ShiftRight':
      onShiftKey()
      break

    default:
      if (event.code === 'KeyA' && metaKey) {
        const value = visibleOptions.value.filter(option => isValidOption(option)).map(option => getOptionValue(option))

        updateModel(event, value)

        event.preventDefault()
        break
      }

      if (!metaKey && isPrintableCharacter(event.key)) {
        !overlayVisible.value && show()
        searchOptions(event)
        event.preventDefault()
      }

      break
  }

  clicked.value = false
}

function onContainerClick(event: MouseEvent) {
  if (props.disabled || props.loading) {
    return
  }

  // NB: event.target is EventTarget per the DOM types, but the runtime
  // contract here is an element click (Select's onContainerClick casts the
  // same way), so the DOM-method reads below go through the HTMLElement cast.
  const target = event.target as HTMLElement

  if (target.tagName === 'INPUT' || target.getAttribute('data-pc-section') === 'clearicon' || target.closest('[data-pc-section="clearicon"]')) {
    return
  }
  else if (!overlay || !overlay.contains(target)) {
    overlayVisible.value
      ? hide(true)
      : show(true)
  }

  clicked.value = true
}

function onClearClick(event: Event) {
  updateModel(event, [])
  props.resetFilterOnClear && (filterValue.value = null)
}

function onFirstHiddenFocus(event: FocusEvent) {
  const focusableEl = event.relatedTarget === focusInput.value
    ? getFirstFocusableElement(overlay!, ':not([data-p-hidden-focusable="true"])')
    : focusInput.value

  focus(focusableEl as HTMLElement)
}

function onLastHiddenFocus(event: FocusEvent) {
  const focusableEl = event.relatedTarget === focusInput.value
    ? getLastFocusableElement(overlay!, ':not([data-p-hidden-focusable="true"])')
    : focusInput.value

  focus(focusableEl as HTMLElement)
}

function onOptionSelect(event: Event, option: MultiSelectOption, index = -1, isFocus = false) {
  if (props.disabled || isOptionDisabled(option)) {
    return
  }

  const selected = isSelected(option)
  let value = null

  if (selected) {
    value = d_value.value.filter((val: unknown) => !equals(val, getOptionValue(option), equalityKey.value))
  }
  else {
    value = [
      ...(d_value.value || []),
      getOptionValue(option),
    ]
  }

  updateModel(event, value)
  index !== -1 && (focusedOptionIndex.value = index)
  isFocus && focus(focusInput.value!)
}

function onOptionMouseMove(event: Event, index: number) {
  if (props.focusOnHover) {
    changeFocusedOptionIndex(event, index)
  }
}

function onOptionSelectRange(event: Event, start = -1, end = -1) {
  start === -1 && (start = findNearestSelectedOptionIndex(end, true))
  end === -1 && (end = findNearestSelectedOptionIndex(start))

  if (start !== -1 && end !== -1) {
    const rangeStart = Math.min(start, end)
    const rangeEnd = Math.max(start, end)
    const value = visibleOptions.value
      .slice(rangeStart, rangeEnd + 1)
      .filter(option => isValidOption(option))
      .map(option => getOptionValue(option))

    updateModel(event, value)
  }
}

function onFilterChange(event: InputEvent) {
  const value = (event.target as HTMLInputElement).value

  filterValue.value = value
  focusedOptionIndex.value = -1
  emit('filter', { originalEvent: event, value })

  !virtualScrollerDisabled.value && virtualScroller!.scrollToIndex(0)
}

function onFilterKeyDown(event: KeyboardEvent) {
  switch (event.code) {
    case 'ArrowDown':
      onArrowDownKey(event)
      break

    case 'ArrowUp':
      onArrowUpKey(event, true)
      break

    case 'ArrowLeft':
    case 'ArrowRight':
      onArrowLeftKey(event, true)
      break

    case 'Home':
      onHomeKey(event, true)
      break

    case 'End':
      onEndKey(event, true)
      break

    case 'Enter':
    case 'NumpadEnter':
      onEnterKey(event)
      break

    case 'Escape':
      onEscapeKey(event)
      break

    case 'Tab':
      onTabKey(event, true)
      break

    default:
      break
  }
}

function onFilterBlur() {
  focusedOptionIndex.value = -1
}

function onFilterUpdated() {
  if (overlayVisible.value) {
    alignOverlay()
  }
}

function onOverlayClick(event: MouseEvent) {
  OverlayEventBus.emit('overlay-click', {
    originalEvent: event,
    target: container.value,
  })
}

function onOverlayKeyDown(event: KeyboardEvent) {
  switch (event.code) {
    case 'Escape':
      onEscapeKey(event)
      break

    default:
      break
  }
}

function onArrowDownKey(event: KeyboardEvent) {
  if (!overlayVisible.value) {
    show()
  }
  else {
    const optionIndex = focusedOptionIndex.value !== -1
      ? findNextOptionIndex(focusedOptionIndex.value)
      : clicked.value
        ? findFirstOptionIndex()
        : findFirstFocusedOptionIndex()

    if (event.shiftKey) {
      onOptionSelectRange(event, startRangeIndex, optionIndex)
    }

    changeFocusedOptionIndex(event, optionIndex)
  }

  event.preventDefault()
}

function onArrowUpKey(event: KeyboardEvent, pressedInInputText = false) {
  if (event.altKey && !pressedInInputText) {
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

    if (event.shiftKey) {
      onOptionSelectRange(event, optionIndex, startRangeIndex)
    }

    changeFocusedOptionIndex(event, optionIndex)

    !overlayVisible.value && show()
    event.preventDefault()
  }
}

function onArrowLeftKey(event: KeyboardEvent, pressedInInputText = false) {
  pressedInInputText && (focusedOptionIndex.value = -1)
}

function onHomeKey(event: KeyboardEvent, pressedInInputText = false) {
  if (pressedInInputText) {
    const target = event.currentTarget as HTMLInputElement

    if (event.shiftKey) {
      target.setSelectionRange(0, (event.target as HTMLInputElement).selectionStart)
    }
    else {
      target.setSelectionRange(0, 0)
      focusedOptionIndex.value = -1
    }
  }
  else {
    const metaKey = event.metaKey || event.ctrlKey
    const optionIndex = findFirstOptionIndex()

    if (event.shiftKey && metaKey) {
      onOptionSelectRange(event, optionIndex, startRangeIndex)
    }

    changeFocusedOptionIndex(event, optionIndex)

    !overlayVisible.value && show()
  }

  event.preventDefault()
}

function onEndKey(event: KeyboardEvent, pressedInInputText = false) {
  if (pressedInInputText) {
    const target = event.currentTarget as HTMLInputElement

    if (event.shiftKey) {
      target.setSelectionRange((event.target as HTMLInputElement).selectionStart, target.value.length)
    }
    else {
      const len = target.value.length

      target.setSelectionRange(len, len)
      focusedOptionIndex.value = -1
    }
  }
  else {
    const metaKey = event.metaKey || event.ctrlKey
    const optionIndex = findLastOptionIndex()

    if (event.shiftKey && metaKey) {
      onOptionSelectRange(event, startRangeIndex, optionIndex)
    }

    changeFocusedOptionIndex(event, optionIndex)

    !overlayVisible.value && show()
  }

  event.preventDefault()
}

function onPageUpKey(event: KeyboardEvent) {
  scrollInView(0)
  event.preventDefault()
}

function onPageDownKey(event: KeyboardEvent) {
  scrollInView(visibleOptions.value.length - 1)
  event.preventDefault()
}

function onEnterKey(event: KeyboardEvent) {
  if (!overlayVisible.value) {
    focusedOptionIndex.value = -1 // reset
    onArrowDownKey(event)
  }
  else {
    if (focusedOptionIndex.value !== -1) {
      if (event.shiftKey) {
        onOptionSelectRange(event, focusedOptionIndex.value)
      }
      else {
        onOptionSelect(event, visibleOptions.value[focusedOptionIndex.value])
      }
    }
  }

  event.preventDefault()
}

function onEscapeKey(event: KeyboardEvent) {
  if (overlayVisible.value) {
    hide(true)
    event.stopPropagation()
  }

  event.preventDefault()
}

function onTabKey(event: KeyboardEvent, pressedInInputText = false) {
  if (!pressedInInputText) {
    if (overlayVisible.value && hasFocusableElements()) {
      focus((event.shiftKey ? lastHiddenFocusableElementOnOverlay.value : firstHiddenFocusableElementOnOverlay.value)!)

      event.preventDefault()
    }
    else {
      if (focusedOptionIndex.value !== -1) {
        onOptionSelect(event, visibleOptions.value[focusedOptionIndex.value])
      }

      overlayVisible.value && hide(props.filter)
    }
  }
}

function onShiftKey() {
  startRangeIndex = focusedOptionIndex.value
}

function onOverlayEnter(el: Element) {
  const element = el as HTMLElement

  ZIndex.set('overlay', element, base.hostInstance.$diatonicvue.config.zIndex.overlay)

  addStyle(element, { position: 'absolute', top: '0' })
  alignOverlay()
  scrollInView()

  props.autoFilterFocus && focus(filterInput.value!.$el)
  autoUpdateModel()

  // Issue: #7508
  base.$attrSelector && element.setAttribute(base.$attrSelector, '')
}

function onOverlayAfterEnter() {
  bindOutsideClickListener()
  bindScrollListener()
  bindResizeListener()

  emit('show')
}

function onOverlayLeave(el: Element) {
  const element = el as HTMLElement

  element.style.pointerEvents = 'none'
  unbindOutsideClickListener()
  unbindScrollListener()
  unbindResizeListener()

  emit('hide')
  overlay = null
}

function onOverlayAfterLeave(el: Element) {
  ZIndex.clear(el as HTMLElement)
}

function alignOverlay() {
  if (props.appendTo === 'self') {
    relativePosition(overlay!, container.value!)
  }
  else {
    overlay!.style.minWidth = `${getOuterWidth(container.value)}px`
    absolutePosition(overlay!, container.value!)
  }
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: Event) => {
      if (overlayVisible.value && isOutsideClicked(event)) {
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

function isOutsideClicked(event: Event) {
  const target = event.target as HTMLElement

  return !(container.value!.isSameNode(target) || container.value!.contains(target) || (overlay && overlay.contains(target)))
}

function getLabelByValue(value: unknown) {
  const options = props.optionGroupLabel
    ? flatOptions(props.options as MultiSelectOption[] | undefined)
    : (props.options as MultiSelectOption[]) || []
  const matchedOption = options.find(option => !isOptionGroup(option) && equals(getOptionValue(option), value, equalityKey.value))

  return getOptionLabel(matchedOption as MultiSelectOption)
}

function getSelectedItemsLabel() {
  const pattern = /\{(.*?)\}/
  const selectedItemsLabel = props.selectedItemsLabel || base.hostInstance.$diatonicvue.config.locale.selectionMessage

  if (pattern.test(selectedItemsLabel)) {
    return selectedItemsLabel.replace(selectedItemsLabel.match(pattern)![0], `${d_value.value.length}`)
  }

  return selectedItemsLabel
}

function onToggleAll(event: Event) {
  if (props.selectAll !== null) {
    emit('selectall-change', { originalEvent: event, checked: !allSelected.value })
  }
  else {
    const value = allSelected.value
      ? []
      : visibleOptions.value.filter(option => isValidOption(option)).map(option => getOptionValue(option))

    updateModel(event, value)
  }
}

function removeOption(event: Event, optionValue: unknown) {
  event.stopPropagation()
  const value = d_value.value.filter((val: unknown) => !equals(val, optionValue, equalityKey.value))

  updateModel(event, value)
}

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- public method in the Options API original (kept for API parity)
function clearFilter() {
  filterValue.value = null
}

function hasFocusableElements() {
  return getFocusableElements(overlay!, ':not([data-p-hidden-focusable="true"])').length > 0
}

function isOptionMatched(option: MultiSelectOption) {
  return isValidOption(option) && typeof getOptionLabel(option) === 'string' && getOptionLabel(option)?.toLocaleLowerCase(props.filterLocale).startsWith(searchValue.toLocaleLowerCase(props.filterLocale))
}

function isValidOption(option: MultiSelectOption) {
  return isNotEmpty(option) && !(isOptionDisabled(option) || isOptionGroup(option))
}

function isValidSelectedOption(option: MultiSelectOption) {
  return isValidOption(option) && isSelected(option)
}

function isEquals(value1: unknown, value2: unknown) {
  return equals(value1, value2, equalityKey.value)
}

function isSelected(option: MultiSelectOption) {
  const optionValue = getOptionValue(option)

  return (d_value.value || []).some((value: unknown) => isEquals(value, optionValue))
}

function findFirstOptionIndex() {
  return visibleOptions.value.findIndex(option => isValidOption(option))
}

function findLastOptionIndex() {
  return findLastIndex(visibleOptions.value, option => isValidOption(option))
}

function findNextOptionIndex(index: number) {
  const matchedOptionIndex = index < visibleOptions.value.length - 1
    ? visibleOptions.value.slice(index + 1).findIndex(option => isValidOption(option))
    : -1

  return matchedOptionIndex > -1
    ? matchedOptionIndex + index + 1
    : index
}

function findPrevOptionIndex(index: number) {
  const matchedOptionIndex = index > 0
    ? findLastIndex(visibleOptions.value.slice(0, index), option => isValidOption(option))
    : -1

  return matchedOptionIndex > -1
    ? matchedOptionIndex
    : index
}

function findSelectedOptionIndex() {
  if ($filled.value) {
    for (let index = d_value.value.length - 1; index >= 0; index--) {
      const value = d_value.value[index]
      const matchedOptionIndex = visibleOptions.value.findIndex(option => isValidSelectedOption(option) && isEquals(value, getOptionValue(option)))

      if (matchedOptionIndex > -1) {
        return matchedOptionIndex
      }
    }
  }

  return -1
}

function findFirstSelectedOptionIndex() {
  return $filled.value
    ? visibleOptions.value.findIndex(option => isValidSelectedOption(option))
    : -1
}

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- public method in the Options API original (kept for API parity)
function findLastSelectedOptionIndex() {
  return $filled.value
    ? findLastIndex(visibleOptions.value, option => isValidSelectedOption(option))
    : -1
}

function findNextSelectedOptionIndex(index: number) {
  const matchedOptionIndex = $filled.value && index < visibleOptions.value.length - 1
    ? visibleOptions.value.slice(index + 1).findIndex(option => isValidSelectedOption(option))
    : -1

  return matchedOptionIndex > -1
    ? matchedOptionIndex + index + 1
    : -1
}

function findPrevSelectedOptionIndex(index: number) {
  const matchedOptionIndex = $filled.value && index > 0
    ? findLastIndex(visibleOptions.value.slice(0, index), option => isValidSelectedOption(option))
    : -1

  return matchedOptionIndex > -1
    ? matchedOptionIndex
    : -1
}

function findNearestSelectedOptionIndex(index: number, firstCheckUp = false) {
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

function findFirstFocusedOptionIndex() {
  const selectedIndex = findFirstSelectedOptionIndex()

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

function searchOptions(event: KeyboardEvent) {
  searchValue = (searchValue || '') + event.key

  let optionIndex = -1

  if (isNotEmpty(searchValue)) {
    if (focusedOptionIndex.value !== -1) {
      optionIndex = visibleOptions.value.slice(focusedOptionIndex.value).findIndex(option => isOptionMatched(option))
      optionIndex = optionIndex === -1
        ? visibleOptions.value.slice(0, focusedOptionIndex.value).findIndex(option => isOptionMatched(option))
        : optionIndex + focusedOptionIndex.value
    }
    else {
      optionIndex = visibleOptions.value.findIndex(option => isOptionMatched(option))
    }

    if (optionIndex === -1 && focusedOptionIndex.value === -1) {
      optionIndex = findFirstFocusedOptionIndex()
    }

    if (optionIndex !== -1) {
      changeFocusedOptionIndex(event, optionIndex)
    }
  }

  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }

  searchTimeout = setTimeout(() => {
    searchValue = ''
    searchTimeout = null
  }, 500)
}

function changeFocusedOptionIndex(event: Event, index: number) {
  if (focusedOptionIndex.value !== index) {
    focusedOptionIndex.value = index
    scrollInView()

    if (selectOnFocus) {
      onOptionSelect(event, visibleOptions.value[index])
    }
  }
}

function scrollInView(index = -1) {
  nextTick(() => {
    const id = index !== -1
      ? `${$id.value}_${index}`
      : focusedOptionId.value
    const element = findSingle(list!, `li[id="${id}"]`)

    if (element) {
      element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    else if (!virtualScrollerDisabled.value) {
      virtualScroller && virtualScroller.scrollToIndex(index !== -1
        ? index
        : focusedOptionIndex.value)
    }
  })
}

function autoUpdateModel() {
  if (props.autoOptionFocus) {
    focusedOptionIndex.value = findFirstFocusedOptionIndex()
  }

  if (selectOnFocus && props.autoOptionFocus && !$filled.value) {
    const value = getOptionValue(visibleOptions.value[focusedOptionIndex.value])

    updateModel(null, [value])
  }
}

function updateModel(event: Event | null, value: unknown) {
  writeValue(value, event)
  emit('change', { originalEvent: event, value })
}

function flatOptions(options: MultiSelectOption[] | undefined) {
  return (options || []).reduce<MultiSelectOption[]>((result, option, index) => {
    const optionGroupChildren = getOptionGroupChildren(option)

    if (optionGroupChildren && Array.isArray(optionGroupChildren)) {
      result.push({ optionGroup: option, group: true, index })
      optionGroupChildren.forEach((o: MultiSelectOption) => result.push(o))
    }
    else {
      result.push(option)
    }

    return result
  }, [] as MultiSelectOption[])
}

function overlayRef(el: Element | ComponentPublicInstance | null) {
  overlay = el as HTMLElement | null
}

function listRef(el: Element | ComponentPublicInstance | null, contentRef: (el: Element | ComponentPublicInstance | null) => void) {
  list = el as HTMLElement | null
  contentRef && contentRef(el) // For VirtualScroller
}

function virtualScrollerRef(el: Element | ComponentPublicInstance | null) {
  virtualScroller = el as { scrollToIndex: (index: number) => void } | null
}
</script>

<template>
  <div ref="container" :class="base.cx('root')" :style="base.sx('root')" :data-p="containerDataP" v-bind="base.ptmi('root')" @click="onContainerClick">
    <div class="p-hidden-accessible" v-bind="base.ptm('hiddenInputContainer')" :data-p-hidden-accessible="true">
      <input
        :id="inputId"
        ref="focusInput"
        type="text"
        readonly
        :disabled="disabled"
        :placeholder="placeholder"
        :tabindex="!disabled ? tabindex : -1"
        role="combobox"
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        aria-haspopup="listbox"
        :aria-expanded="overlayVisible"
        :aria-controls="overlayVisible ? `${$id}_list` : undefined"
        :aria-activedescendant="focused ? focusedOptionId : undefined"
        :aria-invalid="invalid || undefined"
        v-bind="base.ptm('hiddenInput')"
        @focus="onFocus"
        @blur="onBlur"
        @keydown="onKeyDown"
      >
    </div>
    <div :class="base.cx('labelContainer')" v-bind="base.ptm('labelContainer')">
      <div :class="base.cx('label')" :data-p="labelDataP" v-bind="base.ptm('label')">
        <slot name="value" :value="d_value" :placeholder="placeholder">
          <template v-if="display === 'comma'">
            {{ label || 'empty' }}
          </template>
          <template v-else-if="display === 'chip'">
            <template v-if="loading && (!options || options.length === 0)">
              {{ placeholder || 'empty' }}
            </template>
            <template v-else-if="chipSelectedItems">
              <span>{{ label }}</span>
            </template>
            <template v-else>
              <span v-for="(item, idx) of d_value" :key="`chip-${getLabelByValue(item)}_${idx}`" :class="base.cx('chipItem')" v-bind="base.ptm('chipItem')">
                <slot name="chip" :value="item" :removeCallback="(event: Event) => removeOption(event, item)">
                  <!-- TODO: removetokenicon and removeTokenIcon  deprecated since v4.0. Use chipicon slot and chipIcon prop -->
                  <Chip :class="base.cx('pcChip')" :label="getLabelByValue(item)" :remove-icon="chipIcon || removeTokenIcon" removable :unstyled="unstyled" :pt="base.ptm('pcChip')" @remove="removeOption($event, item)">
                    <template #removeicon>
                      <slot :name="$slots.chipicon ? 'chipicon' : 'removetokenicon'" :class="base.cx('chipIcon')" :item="item" :removeCallback="(event: Event) => removeOption(event, item)" />
                    </template>
                  </Chip>
                </slot>
              </span>
            </template>
            <template v-if="!d_value || d_value.length === 0">
              {{ placeholder || 'empty' }}
            </template>
          </template>
        </slot>
      </div>
    </div>
    <slot v-if="isClearIconVisible" name="clearicon" :class="base.cx('clearIcon')" :clearCallback="onClearClick">
      <!-- eslint-disable-next-line vue/no-unused-refs -- $refs topology kept verbatim from the Options API original (dead but public plumbing) -->
      <component :is="clearIcon ? 'i' : TimesIcon" ref="clearIcon" :class="[base.cx('clearIcon'), clearIcon]" v-bind="base.ptm('clearIcon')" data-pc-section="clearicon" @click="onClearClick" />
    </slot>
    <div :class="base.cx('dropdown')" v-bind="base.ptm('dropdown')">
      <slot v-if="loading" name="loadingicon" :class="base.cx('loadingIcon')">
        <span v-if="loadingIcon" class="di-spin" :class="[base.cx('loadingIcon'), loadingIcon]" aria-hidden="true" v-bind="base.ptm('loadingIcon')" />
        <SpinnerIcon v-else :class="base.cx('loadingIcon')" spin aria-hidden="true" v-bind="base.ptm('loadingIcon')" />
      </slot>
      <slot v-else name="dropdownicon" :class="base.cx('dropdownIcon')">
        <component :is="dropdownIcon ? 'span' : ChevronDownIcon" :class="[base.cx('dropdownIcon'), dropdownIcon]" aria-hidden="true" :data-p="dropdownIconDataP" v-bind="base.ptm('dropdownIcon')" />
      </slot>
    </div>
    <Portal :append-to="appendTo">
      <transition name="p-anchored-overlay" v-bind="base.ptm('transition')" @enter="onOverlayEnter" @after-enter="onOverlayAfterEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave">
        <div v-if="overlayVisible" :ref="overlayRef" :style="[panelStyle, overlayStyle]" :class="[base.cx('overlay'), panelClass, overlayClass]" :data-p="overlayDataP" v-bind="base.ptm('overlay')" @click="onOverlayClick" @keydown="onOverlayKeyDown">
          <span
            ref="firstHiddenFocusableElementOnOverlay"
            role="presentation"
            aria-hidden="true"
            class="p-hidden-accessible p-hidden-focusable"
            :tabindex="0"
            v-bind="base.ptm('hiddenFirstFocusableEl')"
            :data-p-hidden-accessible="true"
            :data-p-hidden-focusable="true"
            @focus="onFirstHiddenFocus"
          />
          <slot name="header" :value="d_value" :options="visibleOptions" />
          <div v-if="(showToggleAll && selectionLimit == null) || filter" :class="base.cx('header')" v-bind="base.ptm('header')">
            <Checkbox
              v-if="showToggleAll && selectionLimit == null"
              :model-value="allSelected"
              :binary="true"
              :disabled="disabled"
              :variant="variant"
              :aria-label="toggleAllAriaLabel"
              :unstyled="unstyled"
              :pt="getHeaderCheckboxPTOptions('pcHeaderCheckbox')"
              :form-control="{ novalidate: true }"
              @change="onToggleAll"
            >
              <template #icon="slotProps">
                <component :is="$slots.headercheckboxicon" v-if="$slots.headercheckboxicon" :checked="slotProps.checked" :class="slotProps.class" />
                <component :is="checkboxIcon ? 'span' : CheckIcon" v-else-if="slotProps.checked" :class="[slotProps.class, { [String(checkboxIcon)]: slotProps.checked }]" v-bind="getHeaderCheckboxPTOptions('pcHeaderCheckbox.icon')" />
              </template>
            </Checkbox>
            <IconField v-if="filter" :class="base.cx('pcFilterContainer')" :unstyled="unstyled" :pt="base.ptm('pcFilterContainer')">
              <InputText
                ref="filterInput"
                :value="filterValue"
                :class="base.cx('pcFilter')"
                :placeholder="filterPlaceholder"
                :disabled="disabled"
                :variant="variant"
                :unstyled="unstyled"
                role="searchbox"
                autocomplete="off"
                :aria-owns="`${$id}_list`"
                :aria-activedescendant="focusedOptionId ?? undefined"
                :pt="base.ptm('pcFilter')"
                :form-control="{ novalidate: true }"
                @vue:mounted="onFilterUpdated"
                @vue:updated="onFilterUpdated"
                @keydown="onFilterKeyDown"
                @blur="onFilterBlur"
                @input="onFilterChange"
              />
              <InputIcon :unstyled="unstyled" :pt="base.ptm('pcFilterIconContainer')">
                <slot name="filtericon">
                  <span v-if="filterIcon" :class="filterIcon" v-bind="base.ptm('filterIcon')" />
                  <SearchIcon v-else v-bind="base.ptm('filterIcon')" />
                </slot>
              </InputIcon>
            </IconField>
            <span v-if="filter" role="status" aria-live="polite" class="p-hidden-accessible" v-bind="base.ptm('hiddenFilterResult')" :data-p-hidden-accessible="true">
              {{ filterResultMessageText }}
            </span>
          </div>
          <div :class="base.cx('listContainer')" :style="{ 'max-height': virtualScrollerDisabled ? scrollHeight : '' }" v-bind="base.ptm('listContainer')">
            <VirtualScroller :ref="virtualScrollerRef" v-bind="virtualScrollerOptions" :items="visibleOptions" :style="{ height: scrollHeight }" :tabindex="-1" :disabled="virtualScrollerDisabled" :pt="base.ptm('virtualScroller')">
              <template #content="{ styleClass, contentRef, items, getItemOptions, contentStyle, itemSize }">
                <ul :id="`${$id}_list`" :ref="(el) => listRef(el, contentRef)" :class="[base.cx('list'), styleClass]" :style="contentStyle" role="listbox" aria-multiselectable="true" :aria-label="listAriaLabel" v-bind="base.ptm('list')">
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
                      :class="base.cx('option', { option, index: i, getItemOptions })"
                      role="option"
                      :aria-label="getOptionLabel(option)"
                      :aria-selected="isSelected(option)"
                      :aria-disabled="isOptionDisabled(option)"
                      :aria-setsize="ariaSetSize"
                      :aria-posinset="getAriaPosInset(getOptionIndex(i, getItemOptions))"
                      v-bind="getCheckboxPTOptions(option, getItemOptions, i, 'option')"
                      :data-p-selected="isSelected(option)"
                      :data-p-focused="focusedOptionIndex === getOptionIndex(i, getItemOptions)"
                      :data-p-disabled="isOptionDisabled(option)"
                      @click="onOptionSelect($event, option, getOptionIndex(i, getItemOptions), true)"
                      @mousemove="onOptionMouseMove($event, getOptionIndex(i, getItemOptions))"
                    >
                      <Checkbox
                        :default-value="isSelected(option)"
                        :binary="true"
                        :tabindex="-1"
                        :variant="variant"
                        :unstyled="unstyled"
                        :pt="getCheckboxPTOptions(option, getItemOptions, i, 'pcOptionCheckbox')"
                        :form-control="{ novalidate: true }"
                      >
                        <template #icon="slotProps">
                          <component :is="$slots.optioncheckboxicon || $slots.itemcheckboxicon" v-if="$slots.optioncheckboxicon || $slots.itemcheckboxicon" :checked="slotProps.checked" :class="slotProps.class" />
                          <component
                            :is="checkboxIcon ? 'span' : CheckIcon"
                            v-else-if="slotProps.checked"
                            :class="[slotProps.class, { [String(checkboxIcon)]: slotProps.checked }]"
                            v-bind="getCheckboxPTOptions(option, getItemOptions, i, 'pcOptionCheckbox.icon')"
                          />
                        </template>
                      </Checkbox>
                      <slot name="option" :option="option" :selected="isSelected(option)" :index="getOptionIndex(i, getItemOptions)">
                        <span v-bind="base.ptm('optionLabel')">{{ getOptionLabel(option) }}</span>
                      </slot>
                    </li>
                  </template>
                  <li v-if="filterValue && (!items || (items && items.length === 0))" :class="base.cx('emptyMessage')" role="option" v-bind="base.ptm('emptyMessage')">
                    <slot name="emptyfilter">
                      {{ emptyFilterMessageText }}
                    </slot>
                  </li>
                  <li v-else-if="!options || (options && options.length === 0)" :class="base.cx('emptyMessage')" role="option" v-bind="base.ptm('emptyMessage')">
                    <slot name="empty">
                      {{ emptyMessageText }}
                    </slot>
                  </li>
                </ul>
              </template>
              <template v-if="$slots.loader" #loader="{ options }">
                <slot name="loader" :options="options" />
              </template>
            </VirtualScroller>
          </div>
          <slot name="footer" :value="d_value" :options="visibleOptions" />
          <span v-if="!options || (options && options.length === 0)" role="status" aria-live="polite" class="p-hidden-accessible" v-bind="base.ptm('hiddenEmptyMessage')" :data-p-hidden-accessible="true">
            {{ emptyMessageText }}
          </span>
          <span role="status" aria-live="polite" class="p-hidden-accessible" v-bind="base.ptm('hiddenSelectedMessage')" :data-p-hidden-accessible="true">
            {{ selectedMessageText }}
          </span>
          <span
            ref="lastHiddenFocusableElementOnOverlay"
            role="presentation"
            aria-hidden="true"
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
