<script setup lang="ts">
import type { HintedString } from '@diatonicvue/core'
import type { ComponentPublicInstance, PropType } from 'vue'
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps } from '@diatonicvue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@diatonicvue/core/usebaseinput'
import { ConnectedOverlayScrollHandler } from '@diatonicvue/core/utils'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import SpinnerIcon from '@diatonicvue/icons/spinner'
import TimesIcon from '@diatonicvue/icons/times'
import { absolutePosition, addStyle, findSingle, focus, getOuterWidth, isTouchDevice, relativePosition } from '@primeuix/utils/dom'
import { equals, findLastIndex, isEmpty, isNotEmpty, isPrintableCharacter, isString, resolveFieldData } from '@primeuix/utils/object'
import { ZIndex } from '@primeuix/utils/zindex'
import CascadeSelectStyle from 'diatonicvue/cascadeselect/style'
import OverlayEventBus from 'diatonicvue/overlayeventbus'
import Portal from 'diatonicvue/portal'
import { computed, nextTick, onBeforeUnmount, onMounted, provide, reactive, ref, watch } from 'vue'
import CascadeSelectSub from './CascadeSelectSub.vue'

interface FocusedOptionInfo {
  index: number
  level?: number
  parentKey: string
}

interface OptionChangeEvent {
  originalEvent?: Event
  processedOption: ProcessedOption
  type?: string
  isFocus?: boolean
  isHide?: boolean
  preventSelection?: boolean
}

defineOptions({
  name: 'CascadeSelect',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
  // Own props (verbatim — BaseCascadeSelect's prop surface; bare `null` and
  // `type: null` normalize to untyped props, SelectButton precedent)
  options: Array,
  optionLabel: null,
  optionValue: null,
  optionDisabled: null,
  optionGroupLabel: null,
  optionGroupChildren: null,
  placeholder: String,
  breakpoint: {
    type: String,
    default: '960px',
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
  panelStyle: {
    type: Object,
    default: null,
  },
  panelProps: {
    type: null,
    default: null,
  },
  overlayClass: {
    type: [String, Object],
    default: null,
  },
  overlayStyle: {
    type: Object,
    default: null,
  },
  overlayProps: {
    type: null,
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
  dropdownIcon: {
    type: String,
    default: undefined,
  },
  loadingIcon: {
    type: String,
    default: undefined,
  },
  optionGroupIcon: {
    type: String,
    default: undefined,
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
  emptyMessage: {
    type: String,
    default: null,
  },
  tabindex: {
    type: Number,
    default: 0,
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

// Union of CascadeSelect's emits and BaseEditableHolder's
// ['update:modelValue', 'value-change'] — Vue merges `emits` across the
// extends chain, so the effective declaration is the union (base first).
const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'change',
  'focus',
  'blur',
  'click',
  'group-change',
  'before-show',
  'before-hide',
  'hide',
  'show',
])

// The original's instance-level (non-reactive) fields — per-instance closure
// state. `list` is the original's dead read (`this.list` is never declared →
// undefined, and findSingle(undefined, …) returns null — kept verbatim, inert).
let overlay: HTMLElement | null = null
let outsideClickListener: ((event: Event) => void) | null = null
let matchMediaListener: (() => void) | null = null
let scrollHandler: ConnectedOverlayScrollHandler | null = null
let resizeListener: (() => void) | null = null
let searchTimeout: ReturnType<typeof setTimeout> | null = null
// NB: dead null initializer — isOptionMatched only runs via searchOptions,
// which assigns a string first; the runtime null init is preserved.
let searchValue: string = null!
const list: Element | null = null

// The original's reactive state (data()), one top-level ref per key so the
// template, the listeners and the facade's `state` share the same bindings.
const clicked = ref(false)
const focused = ref(false)
const focusedOptionInfo = ref<FocusedOptionInfo>({ index: -1, level: 0, parentKey: '' })
const activeOptionPath = ref<ProcessedOption[]>([])
const overlayVisible = ref(false)
const dirty = ref(false)
const mobileActive = ref(false)
const query = ref<MediaQueryList | null>(null)
const queryMatches = ref(false)

// Template refs keep their ORIGINAL names — `ref="container"`/`ref="focusInput"`
// set both the setup binding and `$refs.*` (the facade's dynamic `$refs`
// getter keeps them visible to PT consumers). The root div is both
// `$refs.container` and the original's `this.$el`.
const container = ref<HTMLElement | null>(null)
const focusInput = ref<HTMLInputElement | null>(null)

// Style callbacks read $invalid/$variant/$filled/$fluid/label/queryMatches/
// focused/overlayVisible through the facade; the exposed object is filled
// AFTER the call (the facade reads `options.exposed` lazily, unwrapping refs).
const styleExposed: Record<string, unknown> = {}

// `$data`/`$params.state`: the original merged data was { d_value
// (BaseEditableHolder), clicked, focused, … } — the extends merge enumerates
// the base keys FIRST. d_value is declared up front (undefined until the
// composable call fills it — assigning into an existing key keeps its
// position) so the enumeration order matches the original byte-for-byte.
const state = reactive<Record<string, unknown>>({
  d_value: undefined,
  clicked,
  focused,
  focusedOptionInfo,
  activeOptionPath,
  overlayVisible,
  dirty,
  mobileActive,
  query,
  queryMatches,
})

const base = useBaseInput(props, {
  style: CascadeSelectStyle,
  exposed: styleExposed,
  state,
})

state.d_value = base.d_value

// Provide $pcCascadeSelect and $parentInstance (mirroring BaseCascadeSelect's
// provide topology)
provide('$pcCascadeSelect', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { d_value, $filled, writeValue, $id } = base

const label = computed(() => {
  const lbl = props.placeholder || 'p-emptylabel'

  if ($filled.value) {
    const path = findOptionPathByValue(d_value.value)!
    const processedOption = isNotEmpty(path)
      ? path[path.length - 1]
      : null

    return processedOption
      ? getOptionLabel(processedOption.option)
      : lbl
  }

  return lbl
})
const processedOptions = computed(() => createProcessedOptions((props.options || []) as CascadeSelectOption[]))
const visibleOptions = computed(() => {
  const processedOption = activeOptionPath.value && activeOptionPath.value.find(p => p.key === focusedOptionInfo.value.parentKey)

  return processedOption ? processedOption.children : processedOptions.value
})
const equalityKey = computed(() => props.optionValue ? null : props.dataKey)
const searchMessageText = computed(() => props.searchMessage || base.hostInstance.$diatonicvue.config.locale.searchMessage || '')
const emptySearchMessageText = computed(() => props.emptySearchMessage || base.hostInstance.$diatonicvue.config.locale.emptySearchMessage || '')
const searchResultMessageText = computed(() => isNotEmpty(visibleOptions.value)
  ? searchMessageText.value.replaceAll('{0}', visibleOptions.value.length)
  : emptySearchMessageText.value)
// Dead in the template too — kept for API parity (public computed on the original instance)
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
const emptyMessageText = computed(() => props.emptyMessage || base.hostInstance.$diatonicvue.config.locale.emptyMessage || '')
const selectionMessageText = computed(() => props.selectionMessage || base.hostInstance.$diatonicvue.config.locale.selectionMessage || '')
const emptySelectionMessageText = computed(() => props.emptySelectionMessage || base.hostInstance.$diatonicvue.config.locale.emptySelectionMessage || '')
const selectedMessageText = computed(() => $filled.value
  ? selectionMessageText.value.replaceAll('{0}', '1')
  : emptySelectionMessageText.value)
const focusedOptionId = computed(() => {
  return focusedOptionInfo.value.index !== -1
    ? `${$id.value}${isNotEmpty(focusedOptionInfo.value.parentKey)
      ? `_${focusedOptionInfo.value.parentKey}`
      : ''}_${focusedOptionInfo.value.index}`
    : null
})
const isClearIconVisible = computed(() => {
  return props.showClear && d_value.value != null && isNotEmpty(props.options) && !props.disabled && !props.loading
})

// Style callbacks read these through the facade in BOTH dev and prod (inline
// builds leave setupState empty — the exposed step is the only deterministic
// channel); filled AFTER the computeds exist. `$slots` needs no entry — the
// facade target already carries it (CascadeSelectStyle's label callback reads
// instance.$slots.value).
Object.assign(styleExposed, {
  $invalid: base.$invalid,
  $variant: base.$variant,
  $filled: base.$filled,
  $fluid: base.$fluid,
  label,
  queryMatches,
  focused,
  overlayVisible,
})

// @deprecated use $filled instead
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- deprecated computed on the Options API original instance (kept for API parity)
const hasSelectedOption = computed(() => $filled.value)

watch(() => props.options, () => {
  autoUpdateModel()
})

onMounted(() => {
  autoUpdateModel()
  bindMatchMediaListener()
})

onBeforeUnmount(() => {
  unbindOutsideClickListener()
  unbindResizeListener()
  unbindMatchMediaListener()

  if (scrollHandler) {
    scrollHandler.destroy()
    scrollHandler = null
  }

  if (overlay) {
    ZIndex.clear(overlay)
    overlay = null
  }

  if (mobileActive.value) {
    mobileActive.value = false
  }
})

function getOptionLabel(option: CascadeSelectOption) {
  return props.optionLabel
    ? resolveFieldData(option, props.optionLabel)
    : option
}

function getOptionValue(option: CascadeSelectOption) {
  return props.optionValue
    ? resolveFieldData(option, props.optionValue)
    : option
}

function isOptionDisabled(option: CascadeSelectOption) {
  return props.optionDisabled
    ? resolveFieldData(option, props.optionDisabled)
    : false
}

function getOptionGroupLabel(optionGroup: CascadeSelectOption) {
  return props.optionGroupLabel
    ? resolveFieldData(optionGroup, props.optionGroupLabel)
    : null
}

function getOptionGroupChildren(optionGroup: CascadeSelectOption, level: number) {
  return isString(props.optionGroupChildren)
    ? resolveFieldData(optionGroup, props.optionGroupChildren)
    : resolveFieldData(optionGroup, props.optionGroupChildren[level])
}

// Dead in the original too — kept for API parity (public method on the original instance)
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
function isOptionGroup(option: CascadeSelectOption, level: number) {
  return Object.hasOwn(option, props.optionGroupChildren[level])
}

function getProccessedOptionLabel(processedOption: ProcessedOption = {} as ProcessedOption) {
  const grouped = isProccessedOptionGroup(processedOption)

  return grouped
    ? getOptionGroupLabel(processedOption.option)
    : getOptionLabel(processedOption.option)
}

function isProccessedOptionGroup(processedOption: ProcessedOption) {
  return isNotEmpty(processedOption?.children)
}

function show(isFocus?: boolean) {
  emit('before-show')
  overlayVisible.value = true
  activeOptionPath.value = $filled.value
    ? findOptionPathByValue(d_value.value)!
    : activeOptionPath.value

  if ($filled.value && isNotEmpty(activeOptionPath.value)) {
    const processedOption = activeOptionPath.value[activeOptionPath.value.length - 1]

    focusedOptionInfo.value = { index: processedOption.index, level: processedOption.level, parentKey: processedOption.parentKey }
  }
  else {
    focusedOptionInfo.value = {
      index: props.autoOptionFocus
        ? findFirstFocusedOptionIndex()
        : findSelectedOptionIndex(),
      level: 0,
      parentKey: '',
    }
  }

  isFocus && focus(focusInput.value!)
}

function hide(isFocus?: boolean) {
  const _hide = () => {
    emit('before-hide')
    overlayVisible.value = false
    clicked.value = false
    activeOptionPath.value = []
    focusedOptionInfo.value = { index: -1, level: 0, parentKey: '' }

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
  emit('focus', event)
}

function onBlur(event: FocusEvent) {
  focused.value = false
  focusedOptionInfo.value = { index: -1, level: 0, parentKey: '' }
  searchValue = ''
  emit('blur', event)
  base.formField.value.onBlur?.()
}

function onKeyDown(event: KeyboardEvent) {
  if (props.disabled || props.loading) {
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

    case 'Space':
      onSpaceKey(event)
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

    case 'PageDown':
    case 'PageUp':
    case 'Backspace':
    case 'ShiftLeft':
    case 'ShiftRight':
      // NOOP
      break

    default:
      if (!metaKey && isPrintableCharacter(event.key)) {
        !overlayVisible.value && show()
        searchOptions(event, event.key)
      }

      break
  }

  clicked.value = false
}

function onOptionChange(event: OptionChangeEvent) {
  const { processedOption, type } = event

  if (isEmpty(processedOption))
    return

  const { index, key, level, parentKey, children } = processedOption
  const grouped = isNotEmpty(children)
  const path = activeOptionPath.value
    ? activeOptionPath.value.filter(p => p.parentKey !== parentKey && p.parentKey !== key)
    : []

  focusedOptionInfo.value = { index, level, parentKey }

  if (type == 'hover' && queryMatches.value) {
    return
  }

  if (grouped) {
    path.push(processedOption)
  }

  activeOptionPath.value = path
}

function onOptionClick(event: OptionChangeEvent) {
  const { originalEvent, processedOption, isFocus, isHide, preventSelection } = event
  const { index, key, level, parentKey } = processedOption
  const grouped = isProccessedOptionGroup(processedOption)
  const selected = isSelected(processedOption)

  if (selected) {
    activeOptionPath.value = activeOptionPath.value.filter(p => key !== p.key && key.startsWith(p.key))
    focusedOptionInfo.value = { index, level, parentKey }
  }
  else {
    if (grouped) {
      onOptionChange(event)
      onOptionGroupSelect(originalEvent!, processedOption)
    }
    else {
      const path = activeOptionPath.value.filter(p => p.parentKey !== parentKey)

      path.push(processedOption)

      focusedOptionInfo.value = { index, level, parentKey }

      if (!preventSelection || processedOption?.children.length !== 0) {
        activeOptionPath.value = path
        onOptionSelect(originalEvent!, processedOption, isHide)
      }
    }
  }

  isFocus && focus(focusInput.value!)
}

function onOptionMouseEnter(event: OptionChangeEvent) {
  if (props.focusOnHover) {
    if (event.processedOption.level === 0) {
      dirty.value = true
    }

    if (dirty.value || (!dirty.value && isNotEmpty(d_value.value))) {
      onOptionChange({ ...event, type: 'hover' })
    }
    else if (!dirty.value && event.processedOption.level === 0) {
      onOptionClick({ ...event, type: 'hover' })
    }
  }
}

function onOptionMouseMove(event: OptionChangeEvent) {
  if (focused.value && props.focusOnHover) {
    changeFocusedOptionIndex(event, event.processedOption.index)
  }
}

function onOptionSelect(event: Event, processedOption: ProcessedOption, isHide = true) {
  const value = getOptionValue(processedOption?.option)

  activeOptionPath.value.forEach(p => (p.selected = true))
  updateModel(event, value)
  isHide && hide(true)
}

function onOptionGroupSelect(event: Event, processedOption: ProcessedOption) {
  dirty.value = true
  emit('group-change', { originalEvent: event, value: processedOption.option })
}

function onContainerClick(event: MouseEvent) {
  if (props.disabled || props.loading) {
    return
  }

  const target = event.target as HTMLElement

  if (target.getAttribute('data-pc-section') === 'clearicon' || target.closest('[data-pc-section="clearicon"]')) {
    return
  }
  else if (!overlay || !overlay.contains(target)) {
    overlayVisible.value
      ? hide()
      : show()
    focus(focusInput.value!)
  }

  clicked.value = true
  emit('click', event)
}

function onClearClick(event: Event) {
  updateModel(event, null)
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
    const optionIndex = focusedOptionInfo.value.index !== -1
      ? findNextOptionIndex(focusedOptionInfo.value.index)
      : clicked.value
        ? findFirstOptionIndex()
        : findFirstFocusedOptionIndex()

    changeFocusedOptionIndex(event, optionIndex, true)
  }

  event.preventDefault()
}

function onArrowUpKey(event: KeyboardEvent) {
  if (event.altKey) {
    if (focusedOptionInfo.value.index !== -1) {
      const processedOption = visibleOptions.value[focusedOptionInfo.value.index]
      const grouped = isProccessedOptionGroup(processedOption)

      !grouped && onOptionChange({ originalEvent: event, processedOption })
    }

    overlayVisible.value && hide()
    event.preventDefault()
  }
  else {
    const optionIndex = focusedOptionInfo.value.index !== -1
      ? findPrevOptionIndex(focusedOptionInfo.value.index)
      : clicked.value
        ? findLastOptionIndex()
        : findLastFocusedOptionIndex()

    changeFocusedOptionIndex(event, optionIndex, true)

    !overlayVisible.value && show()
    event.preventDefault()
  }
}

function onArrowLeftKey(event: KeyboardEvent) {
  if (overlayVisible.value) {
    const processedOption = visibleOptions.value[focusedOptionInfo.value.index]
    const parentOption = activeOptionPath.value.find(p => p.key === processedOption?.parentKey)
    const matched = focusedOptionInfo.value.parentKey === '' || (parentOption && parentOption.key === focusedOptionInfo.value.parentKey)
    const root = isEmpty(processedOption?.parent)

    if (matched) {
      activeOptionPath.value = activeOptionPath.value.filter(p => p.parentKey !== focusedOptionInfo.value.parentKey)
    }

    if (!root) {
      focusedOptionInfo.value = {
        index: -1,
        parentKey: parentOption ? parentOption.parentKey : '',
      }
      searchValue = ''
      onArrowDownKey(event)
    }

    event.preventDefault()
  }
}

function onArrowRightKey(event: KeyboardEvent) {
  if (overlayVisible.value) {
    const processedOption = visibleOptions.value[focusedOptionInfo.value.index]
    const grouped = isProccessedOptionGroup(processedOption)

    if (grouped) {
      const matched = activeOptionPath.value.some(p => processedOption?.key === p.key)

      if (matched) {
        focusedOptionInfo.value = { index: -1, parentKey: processedOption?.key }
        searchValue = ''
        onArrowDownKey(event)
      }
      else {
        onOptionChange({ originalEvent: event, processedOption })
      }
    }

    event.preventDefault()
  }
}

function onHomeKey(event: KeyboardEvent) {
  changeFocusedOptionIndex(event, findFirstOptionIndex())

  !overlayVisible.value && show()
  event.preventDefault()
}

function onEndKey(event: KeyboardEvent) {
  changeFocusedOptionIndex(event, findLastOptionIndex())

  !overlayVisible.value && show()
  event.preventDefault()
}

function onEnterKey(event: KeyboardEvent) {
  if (!overlayVisible.value) {
    // eslint-disable-next-line ts/no-unused-expressions -- TODO(phase-3): looks like a botched '= -1' reset; confirm intent during conversion
    focusedOptionInfo.value.index !== -1 // reset
    onArrowDownKey(event)
  }
  else {
    if (focusedOptionInfo.value.index !== -1) {
      const processedOption = visibleOptions.value[focusedOptionInfo.value.index]
      const grouped = isProccessedOptionGroup(processedOption)

      onOptionClick({ originalEvent: event, processedOption, preventSelection: false })
      !grouped && hide()
    }
  }

  event.preventDefault()
}

function onSpaceKey(event: KeyboardEvent) {
  onEnterKey(event)
}

function onEscapeKey(event: KeyboardEvent) {
  overlayVisible.value && hide(true)
  event.preventDefault()
}

function onTabKey(event: KeyboardEvent) {
  if (focusedOptionInfo.value.index !== -1) {
    const processedOption = visibleOptions.value[focusedOptionInfo.value.index]
    const grouped = isProccessedOptionGroup(processedOption)

    !grouped && onOptionChange({ originalEvent: event, processedOption })
  }

  overlayVisible.value && hide()
}

function onOverlayEnter(el: Element) {
  const element = el as HTMLElement

  ZIndex.set('overlay', element, base.hostInstance.$diatonicvue.config.zIndex.overlay)

  addStyle(element, { position: 'absolute', top: '0' })
  alignOverlay()
  scrollInView()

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
  dirty.value = false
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
    outsideClickListener = (event) => {
      const target = event.target as HTMLElement

      if (overlayVisible.value && overlay && !container.value!.contains(target) && !overlay.contains(target)) {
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

function bindMatchMediaListener() {
  if (!matchMediaListener) {
    const mql = matchMedia(`(max-width: ${props.breakpoint})`)

    query.value = mql
    queryMatches.value = mql.matches

    matchMediaListener = () => {
      queryMatches.value = mql.matches
      mobileActive.value = false
    }

    mql.addEventListener('change', matchMediaListener)
  }
}

function unbindMatchMediaListener() {
  if (matchMediaListener) {
    query.value!.removeEventListener('change', matchMediaListener)
    matchMediaListener = null
  }
}

function isOptionMatched(processedOption: ProcessedOption) {
  return isValidOption(processedOption) && getProccessedOptionLabel(processedOption)?.toLocaleLowerCase(props.searchLocale).startsWith(searchValue.toLocaleLowerCase(props.searchLocale))
}

function isValidOption(processedOption: ProcessedOption) {
  return isNotEmpty(processedOption) && !isOptionDisabled(processedOption.option)
}

function isValidSelectedOption(processedOption: ProcessedOption) {
  return isValidOption(processedOption) && isSelected(processedOption)
}

function isSelected(processedOption: ProcessedOption) {
  return activeOptionPath.value && activeOptionPath.value.some(p => p.key === processedOption.key)
}

function findFirstOptionIndex() {
  return visibleOptions.value.findIndex(processedOption => isValidOption(processedOption))
}

function findLastOptionIndex() {
  return findLastIndex(visibleOptions.value, processedOption => isValidOption(processedOption))
}

function findNextOptionIndex(index: number) {
  const matchedOptionIndex = index < visibleOptions.value.length - 1
    ? visibleOptions.value.slice(index + 1).findIndex(processedOption => isValidOption(processedOption))
    : -1

  return matchedOptionIndex > -1
    ? matchedOptionIndex + index + 1
    : index
}

function findPrevOptionIndex(index: number) {
  const matchedOptionIndex = index > 0
    ? findLastIndex(visibleOptions.value.slice(0, index), processedOption => isValidOption(processedOption))
    : -1

  return matchedOptionIndex > -1
    ? matchedOptionIndex
    : index
}

function findSelectedOptionIndex() {
  return visibleOptions.value.findIndex(processedOption => isValidSelectedOption(processedOption))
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

// Param renamed from the original's `processedOptions` (it would shadow the
// top-level computed of the same name); the original reassigns the param —
// same semantics via the local `processed`.
function findOptionPathByValue(value: unknown, options: ProcessedOption[] | undefined = undefined, level = 0): ProcessedOption[] | null | undefined {
  const processed = options || (level === 0 && processedOptions.value)

  if (!processed)
    return null
  if (isEmpty(value))
    return []

  for (let i = 0; i < processed.length; i++) {
    const processedOption = processed[i]

    if (equals(value, getOptionValue(processedOption.option), equalityKey.value)) {
      return [processedOption]
    }

    const matchedOptions = findOptionPathByValue(value, processedOption.children, level + 1)

    if (matchedOptions) {
      matchedOptions.unshift(processedOption)

      return matchedOptions
    }
  }
}

function searchOptions(event: KeyboardEvent, char: string) {
  searchValue = (searchValue || '') + char

  let optionIndex = -1
  let matched = false

  if (isNotEmpty(searchValue)) {
    if (focusedOptionInfo.value.index !== -1) {
      optionIndex = visibleOptions.value.slice(focusedOptionInfo.value.index).findIndex(processedOption => isOptionMatched(processedOption))
      optionIndex = optionIndex === -1
        ? visibleOptions.value.slice(0, focusedOptionInfo.value.index).findIndex(processedOption => isOptionMatched(processedOption))
        : optionIndex + focusedOptionInfo.value.index
    }
    else {
      optionIndex = visibleOptions.value.findIndex(processedOption => isOptionMatched(processedOption))
    }

    if (optionIndex !== -1) {
      matched = true
    }

    if (optionIndex === -1 && focusedOptionInfo.value.index === -1) {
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

// NB: the hover path (onOptionMouseMove) forwards Sub's payload object here —
// it lands nested as `originalEvent` at runtime; the casts preserve that.
function changeFocusedOptionIndex(event: Event | OptionChangeEvent, index: number, preventSelection?: boolean) {
  if (focusedOptionInfo.value.index !== index) {
    focusedOptionInfo.value.index = index
    scrollInView()

    if (props.focusOnHover) {
      onOptionClick({
        originalEvent: event as Event,
        processedOption: visibleOptions.value[index],
        isHide: false,
        preventSelection,
      })
    }

    if (props.selectOnFocus) {
      onOptionChange({ originalEvent: event as Event, processedOption: visibleOptions.value[index], isHide: false })
    }
  }
}

function scrollInView(index = -1) {
  nextTick(() => {
    const id = index !== -1
      ? `${$id.value}_${index}`
      : focusedOptionId.value
    const element = findSingle(list as Element, `li[id="${id}"]`)

    if (element) {
      element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' })
    }
  })
}

function autoUpdateModel() {
  if (props.selectOnFocus && props.autoOptionFocus && !$filled.value) {
    focusedOptionInfo.value.index = findFirstFocusedOptionIndex()
    onOptionChange({ processedOption: visibleOptions.value[focusedOptionInfo.value.index], isHide: false })

    !overlayVisible.value && (focusedOptionInfo.value = { index: -1, level: 0, parentKey: '' })
  }
}

function updateModel(event: Event, value: unknown) {
  writeValue(value, event)
  emit('change', { originalEvent: event, value })
}

function createProcessedOptions(options: CascadeSelectOption[], level = 0, parent: ProcessedOption | Record<string, unknown> = {}, parentKey = '') {
  const processedOptions: ProcessedOption[] = []

  options
  && options.forEach((option, index) => {
    const key = (parentKey !== ''
      ? `${parentKey}_`
      : '') + index
    // NB: `children` is filled in right below (recursive groups) — the cast
    // covers the post-literal field.
    const newOption = {
      option,
      index,
      level,
      key,
      parent,
      parentKey,
    } as ProcessedOption

    newOption.children = createProcessedOptions(getOptionGroupChildren(option, level), level + 1, newOption, key)
    processedOptions.push(newOption)
  })

  return processedOptions
}

function overlayRef(el: Element | ComponentPublicInstance | null) {
  overlay = el as HTMLElement | null
}
</script>

<script lang="ts">
// CascadeSelectOption + ProcessedOption — the raw-option record and the
// processed-option shape built by createProcessedOptions in <script setup>
// above. Exported from this plain <script> block (module scope —
// TieredMenu/MegaMenu precedent) so CascadeSelectSub.vue can type-import
// them; deliberately NOT in CascadeSelect.ts, because the .ts files are the
// public types surface (generate-dts emits a .d.ts per .ts and typedoc
// documents every export — apidoc parity gate). No imports here: both blocks
// share module scope (a duplicate import across them is TS2300), and
// import/first flags imports in this block — its --fix "reorder to top"
// rewrites corrupt the SFC (truncate <script setup>).

// Internal record shape produced by createProcessedOptions — the nested option
// path nodes threaded through activeOptionPath / visibleOptions and the Sub's
// option events. Raw option data stays a loose record (resolveFieldData reads
// user-supplied fields off it).
export type CascadeSelectOption = Record<string, unknown>

export interface ProcessedOption {
  option: CascadeSelectOption
  index: number
  level: number
  key: string
  parent: ProcessedOption | Record<string, unknown>
  parentKey: string
  children: ProcessedOption[]
  selected?: boolean
}
</script>

<template>
  <div ref="container" :class="base.cx('root')" :style="base.sx('root')" v-bind="base.ptmi('root')" @click="onContainerClick($event)">
    <div class="p-hidden-accessible" v-bind="base.ptm('hiddenInputContainer')" :data-p-hidden-accessible="true">
      <input
        :id="inputId"
        ref="focusInput"
        type="text"
        :class="inputClass"
        :style="inputStyle"
        readonly
        :disabled="disabled"
        :placeholder="placeholder"
        :tabindex="!disabled ? tabindex : -1"
        role="combobox"
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        aria-haspopup="tree"
        :aria-expanded="overlayVisible"
        :aria-controls="overlayVisible ? `${$id}_tree` : undefined"
        :aria-activedescendant="focused ? focusedOptionId : undefined"
        :aria-invalid="invalid || undefined"
        v-bind="{ ...inputProps, ...base.ptm('hiddenInput') }"
        @focus="onFocus"
        @blur="onBlur"
        @keydown="onKeyDown"
      >
    </div>
    <span :class="base.cx('label')" v-bind="base.ptm('label')">
      <slot name="value" :value="d_value" :placeholder="placeholder">
        {{ label }}
      </slot>
    </span>
    <slot v-if="isClearIconVisible" name="clearicon" :class="base.cx('clearIcon')" :clearCallback="onClearClick">
      <component :is="clearIcon ? 'i' : TimesIcon" ref="clearIcon" :class="[base.cx('clearIcon'), clearIcon]" v-bind="base.ptm('clearIcon')" data-pc-section="clearicon" @click="onClearClick" />
    </slot>
    <div :class="base.cx('dropdown')" role="button" tabindex="-1" v-bind="base.ptm('dropdown')">
      <slot v-if="loading" name="loadingicon" :class="base.cx('loadingIcon')">
        <span v-if="loadingIcon" class="pi-spin" :class="[base.cx('loadingIcon'), loadingIcon]" aria-hidden="true" v-bind="base.ptm('loadingIcon')" />
        <SpinnerIcon v-else :class="base.cx('loadingIcon')" spin aria-hidden="true" v-bind="base.ptm('loadingIcon')" />
      </slot>
      <slot v-else name="dropdownicon" :class="base.cx('dropdownIcon')">
        <component :is="dropdownIcon ? 'span' : ChevronDownIcon" :class="[base.cx('dropdownIcon'), dropdownIcon]" aria-hidden="true" v-bind="base.ptm('dropdownIcon')" />
      </slot>
    </div>
    <span role="status" aria-live="polite" class="p-hidden-accessible" v-bind="base.ptm('hiddenSearchResult')" :data-p-hidden-accessible="true">
      {{ searchResultMessageText }}
    </span>
    <Portal :append-to="appendTo">
      <transition name="p-anchored-overlay" v-bind="base.ptm('transition')" @enter="onOverlayEnter" @after-enter="onOverlayAfterEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave">
        <div
          v-if="overlayVisible"
          :ref="overlayRef"
          :class="[base.cx('overlay'), panelClass, overlayClass]"
          :style="[panelStyle, overlayStyle]"
          v-bind="{ ...panelProps, ...overlayProps, ...base.ptm('overlay') }"
          @click="onOverlayClick"
          @keydown="onOverlayKeyDown"
        >
          <slot name="header" :value="d_value" :options="options" />
          <div :class="base.cx('listContainer')" v-bind="base.ptm('listContainer')">
            <CascadeSelectSub
              :id="`${$id}_tree`"
              role="tree"
              aria-orientation="horizontal"
              :select-id="$id"
              :focused-option-id="focused ? (focusedOptionId ?? undefined) : undefined"
              :options="processedOptions"
              :active-option-path="activeOptionPath"
              :level="0"
              :templates="$slots"
              :option-label="optionLabel"
              :option-value="optionValue"
              :option-disabled="optionDisabled"
              :option-group-icon="optionGroupIcon"
              :option-group-label="optionGroupLabel"
              :option-group-children="optionGroupChildren"
              :value="d_value"
              :pt="pt"
              :unstyled="unstyled"
              @option-change="onOptionClick"
              @option-focus-change="onOptionMouseMove"
              @option-focus-enter-change="onOptionMouseEnter"
            />
          </div>
          <span role="status" aria-live="polite" class="p-hidden-accessible" v-bind="base.ptm('hiddenSelectedMessage')" :data-p-hidden-accessible="true">
            {{ selectedMessageText }}
          </span>
          <slot name="footer" :value="d_value" :options="options" />
        </div>
      </transition>
    </Portal>
  </div>
</template>
