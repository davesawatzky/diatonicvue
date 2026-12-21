<script setup lang="ts">
import type { HintedString } from '@diatonicvue/core'
import type { ComponentPublicInstance, PropType } from 'vue'
import { FilterService } from '@diatonicvue/core/api'
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps } from '@diatonicvue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@diatonicvue/core/usebaseinput'
import { ConnectedOverlayScrollHandler } from '@diatonicvue/core/utils'
import BlankIcon from '@diatonicvue/icons/blank'
import CheckIcon from '@diatonicvue/icons/check'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import SearchIcon from '@diatonicvue/icons/search'
import SpinnerIcon from '@diatonicvue/icons/spinner'
import TimesIcon from '@diatonicvue/icons/times'
import { cn } from 'diatonicuix/utils'
import { absolutePosition, addStyle, findSingle, focus, getFirstFocusableElement, getFocusableElements, getLastFocusableElement, getOuterWidth, isAndroid, isTouchDevice, isVisible, relativePosition } from 'diatonicuix/utils/dom'
import { equals, findLastIndex, isNotEmpty, isPrintableCharacter, resolveFieldData } from 'diatonicuix/utils/object'
import { ZIndex } from 'diatonicuix/utils/zindex'
import IconField from 'diatonicvue/iconfield'
import InputIcon from 'diatonicvue/inputicon'
import InputText from 'diatonicvue/inputtext'
import OverlayEventBus from 'diatonicvue/overlayeventbus'
import Portal from 'diatonicvue/portal'
import vRipple from 'diatonicvue/ripple'
import SelectStyle from 'diatonicvue/select/style'
import VirtualScroller from 'diatonicvue/virtualscroller'
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, provide, reactive, ref, useSlots, watch } from 'vue'

/**
 * The runtime shape of a single options entry. Object options carry their
 * domain fields as `unknown` — they are read back through the optionLabel/
 * optionValue/optionDisabled/optionGroupLabel field accessors, which cross
 * the untyped resolveFieldData boundary. Scalar options (the degenerate
 * `options` case, e.g. `['a', 'b']`) ride the same surface through the
 * props.options `unknown[]` inference, and flatOptions pushes group
 * wrappers shaped `{ optionGroup, group, index }` — also unknown-valued.
 */
type SelectOption = Record<string, unknown>

defineOptions({
  name: 'Select',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
  // BaseSelect.vue props (verbatim — <script setup> has no props inheritance)
  options: Array,
  optionLabel: [String, Function],
  optionValue: [String, Function],
  optionDisabled: [String, Function],
  optionGroupLabel: [String, Function],
  optionGroupChildren: [String, Function],
  scrollHeight: {
    type: String,
    default: '14rem',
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
  editable: Boolean,
  placeholder: {
    type: String,
    default: null,
  },
  dataKey: null,
  showClear: {
    type: Boolean,
    default: false,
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
  labelId: {
    type: String,
    default: null,
  },
  labelClass: {
    type: [String, Object],
    default: null,
  },
  labelStyle: {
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
  panelStyle: {
    type: [String, Object],
    default: null,
  },
  appendTo: {
    type: [String, Object] as PropType<HintedString<'body' | 'self'> | HTMLElement>,
    default: 'body',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  clearIcon: {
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
  resetFilterOnHide: {
    type: Boolean,
    default: false,
  },
  resetFilterOnClear: {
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
  selectOnFocus: {
    type: Boolean,
    default: false,
  },
  focusOnHover: {
    type: Boolean,
    default: true,
  },
  highlightOnSelect: {
    type: Boolean,
    default: true,
  },
  checkmark: {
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
])

// Mirrors the original's `data()` state.
const clicked = ref(false)
const focused = ref(false)
const focusedOptionIndex = ref(-1)
const filterValue = ref<string | null>(null)
const overlayVisible = ref(false)
const queryOrientation = ref<MediaQueryList | null>(null)

// The original's instance-level (non-reactive) custom options — per-instance closure state.
let outsideClickListener: ((event: Event) => void) | null = null
let scrollHandler: ConnectedOverlayScrollHandler | null = null
let resizeListener: (() => void) | null = null
let labelClickListener: (() => void) | null = null
let matchMediaOrientationListener: (() => void) | null = null
let overlay: HTMLElement | null = null
let list: HTMLElement | null = null
let virtualScroller: { scrollToIndex: (index: number) => void } | null = null
let searchTimeout: ReturnType<typeof setTimeout> | null = null
let searchValue: string | null = null
let isModelValueChanged = false

// Template refs: the label element (the original's $refs.focusInput), the
// filter input (the original's $refs.filterInput), the root (the original's
// $refs.container — also stands in for `this.$el`, the same root element) and
// the overlay's hidden focusable sentinels.
const focusInput = ref<HTMLElement | null>(null)
const filterInput = ref<{ $el: HTMLElement } | null>(null)
const container = ref<HTMLElement | null>(null)
const firstHiddenFocusableElementOnOverlay = ref<HTMLElement | null>(null)
const lastHiddenFocusableElementOnOverlay = ref<HTMLElement | null>(null)

const slots = useSlots()

// Style callbacks read $invalid/$variant/$filled/$fluid/label/isSelected/
// isOptionDisabled through the facade and focused/overlayVisible/
// focusedOptionIndex through `state`; the exposed object is filled AFTER the
// call (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseInput(props, {
  style: SelectStyle,
  exposed: styleExposed,
  state: reactive({ focused, overlayVisible, focusedOptionIndex }),
})

// Provide $pcSelect and $parentInstance (mirroring BaseSelect's provide topology)
provide('$pcSelect', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { d_value, $filled, writeValue, $id } = base

const searchFields = computed(() => props.filterFields || [props.optionLabel])
const visibleOptions = computed<SelectOption[]>(() => {
  const options = props.optionGroupLabel
    ? flatOptions(props.options as SelectOption[] | undefined)
    : (props.options as SelectOption[]) || []

  if (filterValue.value) {
    const filteredOptions = FilterService.filter(options, searchFields.value, filterValue.value, props.filterMatchMode, props.filterLocale)

    if (props.optionGroupLabel) {
      const optionGroups = (props.options || []) as SelectOption[]
      const filtered: SelectOption[] = []

      optionGroups.forEach((group) => {
        const groupChildren = getOptionGroupChildren(group)
        const filteredItems = groupChildren.filter((item: SelectOption) => filteredOptions.includes(item))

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
// @deprecated use $filled instead
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- deprecated computed on the Options API original instance (kept for API parity)
const hasSelectedOption = computed(() => $filled.value)
const label = computed(() => {
  const selectedOptionIndex = findSelectedOptionIndex()

  return selectedOptionIndex !== -1
    ? getOptionLabel(visibleOptions.value[selectedOptionIndex])
    : props.placeholder || 'p-emptylabel'
})
const editableInputValue = computed(() => {
  const selectedOptionIndex = findSelectedOptionIndex()

  return selectedOptionIndex !== -1
    ? getOptionLabel(visibleOptions.value[selectedOptionIndex])
    : d_value.value || ''
})
const equalityKey = computed(() => props.optionValue ? null : props.dataKey)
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
    ? selectionMessageText.value.replaceAll('{0}', '1')
    : emptySelectionMessageText.value
})
const focusedOptionId = computed(() => {
  return focusedOptionIndex.value !== -1
    ? `${$id.value}_${focusedOptionIndex.value}`
    : null
})
const ariaSetSize = computed(() => visibleOptions.value.filter(option => !isOptionGroup(option)).length)
const isClearIconVisible = computed(() => {
  return props.showClear && d_value.value != null && !props.disabled && !props.loading
})
const virtualScrollerDisabled = computed(() => !props.virtualScrollerOptions)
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
    placeholder: !props.editable && label.value === props.placeholder,
    clearable: props.showClear,
    disabled: props.disabled,
    editable: props.editable,
    [props.size]: props.size,
    empty: !props.editable && !slots.value && (label.value === 'p-emptylabel' || label.value.length === 0),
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
  label,
  isSelected,
  isOptionDisabled,
})

watch(() => props.modelValue, () => {
  isModelValueChanged = true
})

watch(() => props.options, () => {
  autoUpdateModel()
})

onMounted(() => {
  autoUpdateModel()
  bindLabelClickListener()
  bindMatchMediaOrientationListener()
})

onUpdated(() => {
  if (overlayVisible.value && isModelValueChanged) {
    scrollInView(findSelectedOptionIndex())
  }

  isModelValueChanged = false
})

onBeforeUnmount(() => {
  unbindOutsideClickListener()
  unbindResizeListener()
  unbindLabelClickListener()
  unbindMatchMediaOrientationListener()

  if (scrollHandler) {
    scrollHandler.destroy()
    scrollHandler = null
  }

  if (overlay) {
    ZIndex.clear(overlay)
    overlay = null
  }
})

// NB: VirtualScroller's content slot types `items` as a union (its items
// prop is `Array | null` at the type level), so the v-for index arrives
// typed `string | number`; at runtime it is always the numeric array
// index. The coercion below is where that boundary is absorbed.
function getOptionIndex(index: string | number, fn: (index: number) => { index: number }) {
  const itemIndex = index as number

  return virtualScrollerDisabled.value
    ? itemIndex
    : fn && fn(itemIndex).index
}

function getOptionLabel(option: SelectOption) {
  return props.optionLabel
    ? resolveFieldData(option, props.optionLabel)
    : option
}

function getOptionValue(option: SelectOption) {
  return props.optionValue
    ? resolveFieldData(option, props.optionValue)
    : option
}

function getOptionRenderKey(option: SelectOption, index: number) {
  return `${props.dataKey
    ? resolveFieldData(option, props.dataKey)
    : getOptionLabel(option)}_${index}`
}

function getPTItemOptions(option: SelectOption, itemOptions: (index: number) => { index: number }, index: string | number, key: string) {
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

function isOptionDisabled(option: SelectOption) {
  return props.optionDisabled
    ? resolveFieldData(option, props.optionDisabled)
    : false
}

function isOptionGroup(option: SelectOption) {
  return props.optionGroupLabel && option.optionGroup && option.group
}

function getOptionGroupLabel(optionGroup: SelectOption) {
  return resolveFieldData(optionGroup, props.optionGroupLabel)
}

function getOptionGroupChildren(optionGroup: SelectOption) {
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
      : props.editable
        ? -1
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
        : props.editable
          ? -1
          : findSelectedOptionIndex()
    scrollInView(focusedOptionIndex.value)
  }

  emit('focus', event)
}

function onBlur(event: FocusEvent) {
  setTimeout(() => {
    focused.value = false
    focusedOptionIndex.value = -1
    searchValue = ''
    emit('blur', event)
    base.formField.value.onBlur?.(event)
  }, 100)
}

function onKeyDown(event: KeyboardEvent) {
  if (props.disabled) {
    event.preventDefault()

    return
  }

  if (isAndroid()) {
    switch (event.code) {
      case 'Backspace':
        onBackspaceKey(event, props.editable)
        break
      case 'Enter':
      case 'NumpadDecimal':
        onEnterKey(event)
        break
      default:
        event.preventDefault()
        return
    }
  }

  const metaKey = event.metaKey || event.ctrlKey

  switch (event.code) {
    case 'ArrowDown':
      onArrowDownKey(event)
      break

    case 'ArrowUp':
      onArrowUpKey(event, props.editable)
      break

    case 'ArrowLeft':
    case 'ArrowRight':
      onArrowLeftKey(event, props.editable)
      break

    case 'Home':
      onHomeKey(event, props.editable)
      break

    case 'End':
      onEndKey(event, props.editable)
      break

    case 'PageDown':
      onPageDownKey(event)
      break

    case 'PageUp':
      onPageUpKey(event)
      break

    case 'Space':
      onSpaceKey(event, props.editable)
      break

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

    case 'Backspace':
      onBackspaceKey(event, props.editable)
      break

    case 'ShiftLeft':
    case 'ShiftRight':
      // NOOP
      break

    default:
      if (!metaKey && isPrintableCharacter(event.key)) {
        !overlayVisible.value && show()
        !props.editable && searchOptions(event, event.key)

        if (props.filter) {
          nextTick(() => {
            if (filterInput.value) {
              focus(filterInput.value.$el)
            }
          })
        }
      }

      break
  }

  clicked.value = false
}

function onEditableInput(event: Event) {
  const value = (event.target as HTMLInputElement).value

  searchValue = ''
  const matched = searchOptions(event, value)

  !matched && (focusedOptionIndex.value = -1)

  updateModel(event, value)

  !overlayVisible.value && isNotEmpty(value) && show()
}

function onContainerClick(event: MouseEvent) {
  if (props.disabled || props.loading) {
    return
  }

  // NB: event.target is EventTarget per the DOM types, but the runtime
  // contract here is an element click (TreeSelect's onContainerClick casts
  // the same way), so the DOM-method reads below go through the HTMLElement
  // cast.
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
  updateModel(event, null)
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

function onOptionSelect(event: Event | null, option: SelectOption, isHide = true) {
  if (!overlayVisible.value)
    return

  const value = getOptionValue(option)
  updateModel(event, value)
  isHide && hide(true)
}

function onOptionMouseMove(event: Event, index: number) {
  if (props.focusOnHover) {
    changeFocusedOptionIndex(event, index)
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
  // Check if the event is part of a text composition process (e.g., for Asian languages).
  // If event.isComposing is true, it means the user is still composing text and the input is not finalized.
  if (event.isComposing)
    return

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
      onTabKey(event)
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
    props.editable && changeFocusedOptionIndex(event, findSelectedOptionIndex())
  }
  else {
    const optionIndex = focusedOptionIndex.value !== -1
      ? findNextOptionIndex(focusedOptionIndex.value)
      : clicked.value
        ? findFirstOptionIndex()
        : findFirstFocusedOptionIndex()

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
    changeFocusedOptionIndex(event, findFirstOptionIndex())

    !overlayVisible.value && show()
  }

  event.preventDefault()
}

function onEndKey(event: KeyboardEvent, pressedInInputText = false) {
  if (pressedInInputText) {
    const target = event.currentTarget as HTMLInputElement

    if (event.shiftKey) {
      target.setSelectionRange((event.target as HTMLInputElement).selectionStart, (event.target as HTMLInputElement).value.length)
    }
    else {
      const len = (event.target as HTMLInputElement).value.length

      target.setSelectionRange(len, len)
      focusedOptionIndex.value = -1
    }
  }
  else {
    changeFocusedOptionIndex(event, findLastOptionIndex())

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
      onOptionSelect(event, visibleOptions.value[focusedOptionIndex.value])
    }

    hide(true)
  }

  event.preventDefault()
}

function onSpaceKey(event: KeyboardEvent, pressedInInputText = false) {
  !pressedInInputText && onEnterKey(event)
}

function onEscapeKey(event: KeyboardEvent) {
  overlayVisible.value && hide(true)
  event.preventDefault()
  event.stopPropagation() // @todo will be changed next versionss
}

function onTabKey(event: KeyboardEvent, pressedInInputText = false) {
  if (!pressedInInputText) {
    if (overlayVisible.value && hasFocusableElements()) {
      focus(firstHiddenFocusableElementOnOverlay.value!)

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

function onBackspaceKey(event: KeyboardEvent, pressedInInputText = false) {
  if (pressedInInputText) {
    !overlayVisible.value && show()
  }
}

function onOverlayEnter(el: Element) {
  const element = el as HTMLElement

  ZIndex.set('overlay', element, base.hostInstance.$diatonicvue.config.zIndex.overlay)

  addStyle(element, { position: 'absolute', top: '0' })
  alignOverlay()
  scrollInView()

  // Issue: #7508
  base.$attrSelector && element.setAttribute(base.$attrSelector, '')

  setTimeout(() => {
    props.autoFilterFocus && props.filter && focus(filterInput.value!.$el)
    autoUpdateModel()
  }, 1)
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

  if (props.autoFilterFocus && props.filter && !props.editable) {
    nextTick(() => {
      if (filterInput.value) {
        focus(filterInput.value.$el)
      }
    })
  }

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
    if (overlay) {
      overlay.style.minWidth = `${getOuterWidth(container.value)}px`
      absolutePosition(overlay, container.value!)
    }
  }
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: Event) => {
      const composedPath = event.composedPath()
      if (overlayVisible.value && overlay && !composedPath.includes(container.value as HTMLElement) && !composedPath.includes(overlay)) {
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

function bindLabelClickListener() {
  if (!props.editable && !labelClickListener) {
    const label = document.querySelector(`label[for="${props.labelId}"]`)

    if (label && isVisible(label as HTMLElement)) {
      labelClickListener = () => {
        focus(focusInput.value!)
      }

      label.addEventListener('click', labelClickListener)
    }
  }
}

function unbindLabelClickListener() {
  if (labelClickListener) {
    const label = document.querySelector(`label[for="${props.labelId}"]`)

    if (label) {
      label.removeEventListener('click', labelClickListener)
    }
  }
}

function bindMatchMediaOrientationListener() {
  if (!matchMediaOrientationListener) {
    const query = matchMedia(`(orientation: portrait)`)

    queryOrientation.value = query

    matchMediaOrientationListener = () => {
      alignOverlay()
    }

    queryOrientation.value.addEventListener('change', matchMediaOrientationListener)
  }
}

function unbindMatchMediaOrientationListener() {
  queryOrientation.value!.removeEventListener('change', matchMediaOrientationListener!)
  queryOrientation.value = null
}

function hasFocusableElements() {
  return getFocusableElements(overlay!, ':not([data-p-hidden-focusable="true"])').length > 0
}

function isOptionExactMatched(option: SelectOption) {
  return isValidOption(option) && typeof getOptionLabel(option) === 'string' && getOptionLabel(option)?.toLocaleLowerCase(props.filterLocale) === searchValue!.toLocaleLowerCase(props.filterLocale)
}

function isOptionStartsWith(option: SelectOption) {
  return isValidOption(option) && typeof getOptionLabel(option) === 'string' && getOptionLabel(option)?.toLocaleLowerCase(props.filterLocale).startsWith(searchValue!.toLocaleLowerCase(props.filterLocale))
}

function isValidOption(option: SelectOption) {
  return isNotEmpty(option) && !(isOptionDisabled(option) || isOptionGroup(option))
}

function isValidSelectedOption(option: SelectOption) {
  return isValidOption(option) && isSelected(option)
}

function isSelected(option: SelectOption) {
  return equals(d_value.value, getOptionValue(option), equalityKey.value)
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
  return visibleOptions.value.findIndex(option => isValidSelectedOption(option))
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

function searchOptions(event: Event, char: string) {
  searchValue = (searchValue || '') + char

  let optionIndex = -1
  let matched = false

  if (isNotEmpty(searchValue)) {
    optionIndex = visibleOptions.value.findIndex(option => isOptionExactMatched(option))

    if (optionIndex === -1) {
      optionIndex = visibleOptions.value.findIndex(option => isOptionStartsWith(option))
    }

    if (optionIndex !== -1) {
      matched = true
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

  return matched
}

function changeFocusedOptionIndex(event: Event, index: number) {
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

  if (props.selectOnFocus && props.autoOptionFocus && !$filled.value) {
    onOptionSelect(null, visibleOptions.value[focusedOptionIndex.value], false)
  }
}

function updateModel(event: Event | null, value: unknown) {
  writeValue(value, event)
  emit('change', { originalEvent: event, value })
}

function flatOptions(options: SelectOption[] | undefined) {
  return (options || []).reduce<SelectOption[]>((result, option, index) => {
    result.push({ optionGroup: option, group: true, index })

    const optionGroupChildren = getOptionGroupChildren(option)

    optionGroupChildren && optionGroupChildren.forEach((o: SelectOption) => result.push(o))

    return result
  }, [] as SelectOption[])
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
  <div :id="$id" ref="container" :class="base.cx('root')" :data-p="containerDataP" v-bind="base.ptmi('root')" @click="onContainerClick">
    <input
      v-if="editable"
      :id="labelId || inputId"
      ref="focusInput"
      :name="name"
      type="text"
      :class="[base.cx('label'), inputClass, labelClass]"
      :style="[inputStyle, labelStyle]"
      :value="editableInputValue"
      :placeholder="placeholder"
      :tabindex="!disabled ? tabindex : -1"
      :disabled="disabled"
      autocomplete="off"
      role="combobox"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      aria-haspopup="listbox"
      :aria-expanded="overlayVisible"
      :aria-controls="overlayVisible ? `${$id}_list` : undefined"
      :aria-activedescendant="focused ? focusedOptionId : undefined"
      :aria-invalid="invalid || undefined"
      :data-p="labelDataP"
      v-bind="base.ptm('label')"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeyDown"
      @input="onEditableInput"
    >
    <span
      v-else
      :id="labelId || inputId"
      ref="focusInput"
      :name="name"
      :class="[base.cx('label'), inputClass, labelClass]"
      :style="[inputStyle, labelStyle]"
      :tabindex="!disabled ? tabindex : -1"
      role="combobox"
      :aria-label="ariaLabel || (label === 'p-emptylabel' ? undefined : label)"
      :aria-labelledby="ariaLabelledby"
      aria-haspopup="listbox"
      :aria-expanded="overlayVisible"
      :aria-controls="`${$id}_list`"
      :aria-activedescendant="focused ? focusedOptionId : undefined"
      :aria-invalid="invalid || undefined"
      :aria-disabled="disabled"
      :data-p="labelDataP"
      v-bind="base.ptm('label')"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeyDown"
    >
      <slot name="value" :value="d_value" :placeholder="placeholder">{{ label === 'p-emptylabel' ? '&nbsp;' : (label ?? 'empty') }}</slot>
    </span>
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
        <div v-if="overlayVisible" :ref="overlayRef" :class="[base.cx('overlay'), panelClass, overlayClass]" :style="[panelStyle, overlayStyle]" :data-p="overlayDataP" v-bind="base.ptm('overlay')" @click="onOverlayClick" @keydown="onOverlayKeyDown">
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
          <div v-if="filter" :class="base.cx('header')" v-bind="base.ptm('header')">
            <IconField :unstyled="unstyled" :pt="base.ptm('pcFilterContainer')">
              <InputText
                ref="filterInput"
                type="text"
                :value="filterValue"
                :class="base.cx('pcFilter')"
                :placeholder="filterPlaceholder"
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
            <span role="status" aria-live="polite" class="p-hidden-accessible" v-bind="base.ptm('hiddenFilterResult')" :data-p-hidden-accessible="true">
              {{ filterResultMessageText }}
            </span>
          </div>
          <div :class="base.cx('listContainer')" :style="{ 'max-height': virtualScrollerDisabled ? scrollHeight : '' }" v-bind="base.ptm('listContainer')">
            <VirtualScroller :ref="virtualScrollerRef" v-bind="virtualScrollerOptions" :items="visibleOptions" :style="{ height: scrollHeight }" :tabindex="-1" :disabled="virtualScrollerDisabled" :pt="base.ptm('virtualScroller')">
              <template #content="{ styleClass, contentRef, items, getItemOptions, contentStyle, itemSize }">
                <ul :id="`${$id}_list`" :ref="(el) => listRef(el, contentRef)" :class="[base.cx('list'), styleClass]" :style="contentStyle" role="listbox" v-bind="base.ptm('list')">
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
                        <span :class="base.cx('optionGroupLabel')" v-bind="base.ptm('optionGroupLabel')">{{ getOptionGroupLabel(option.optionGroup) }}</span>
                      </slot>
                    </li>
                    <li
                      v-else
                      :id="`${$id}_${getOptionIndex(i, getItemOptions)}`"
                      v-ripple
                      :class="base.cx('option', { option, focusedOption: getOptionIndex(i, getItemOptions) })"
                      :style="{ height: itemSize ? `${itemSize}px` : undefined }"
                      role="option"
                      :aria-label="getOptionLabel(option)"
                      :aria-selected="isSelected(option)"
                      :aria-disabled="isOptionDisabled(option)"
                      :aria-setsize="ariaSetSize"
                      :aria-posinset="getAriaPosInset(getOptionIndex(i, getItemOptions))"
                      :data-p-selected="!checkmark && isSelected(option)"
                      :data-p-focused="focusedOptionIndex === getOptionIndex(i, getItemOptions)"
                      :data-p-disabled="isOptionDisabled(option)"
                      v-bind="getPTItemOptions(option, getItemOptions, i, 'option')"
                      @mousedown="onOptionSelect($event, option)"
                      @mousemove="onOptionMouseMove($event, getOptionIndex(i, getItemOptions))"
                      @click.stop
                    >
                      <template v-if="checkmark">
                        <CheckIcon v-if="isSelected(option)" :class="base.cx('optionCheckIcon')" v-bind="base.ptm('optionCheckIcon')" />
                        <BlankIcon v-else :class="base.cx('optionBlankIcon')" v-bind="base.ptm('optionBlankIcon')" />
                      </template>
                      <slot name="option" :option="option" :selected="isSelected(option)" :index="getOptionIndex(i, getItemOptions)">
                        <span :class="base.cx('optionLabel')" v-bind="base.ptm('optionLabel')">{{ getOptionLabel(option) }}</span>
                      </slot>
                    </li>
                  </template>
                  <li v-if="filterValue && (!items || (items && items.length === 0))" :class="base.cx('emptyMessage')" role="option" v-bind="base.ptm('emptyMessage')" :data-p-hidden-accessible="true">
                    <slot name="emptyfilter">
                      {{ emptyFilterMessageText }}
                    </slot>
                  </li>
                  <li v-else-if="!options || (options && options.length === 0)" :class="base.cx('emptyMessage')" role="option" v-bind="base.ptm('emptyMessage')" :data-p-hidden-accessible="true">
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
