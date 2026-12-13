<script setup lang="ts">
import type { PropType } from 'vue'
import { cn } from '@primeuix/utils'
import { findSingle, focus, getFirstFocusableElement, isElement } from '@primeuix/utils/dom'
import { equals, findLastIndex, isNotEmpty, isPrintableCharacter, resolveFieldData } from '@primeuix/utils/object'
import { FilterService } from '@primevue/core/api'
import { baseComponentProps } from '@primevue/core/usebase'
import { baseEditableHolderProps, useBaseEditableHolder } from '@primevue/core/usebaseeditableholder'
import BlankIcon from '@primevue/icons/blank'
import CheckIcon from '@primevue/icons/check'
import SearchIcon from '@primevue/icons/search'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import ListboxStyle from 'primevue/listbox/style'
import vRipple from 'primevue/ripple'
import VirtualScroller from 'primevue/virtualscroller'
import { computed, nextTick, onMounted, provide, ref, watch } from 'vue'

defineOptions({
  name: 'Listbox',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  options: Array,
  optionLabel: null,
  optionValue: null,
  optionDisabled: null,
  optionGroupLabel: null,
  optionGroupChildren: null,
  listStyle: null,
  scrollHeight: {
    type: String,
    default: '14rem',
  },
  dataKey: null,
  multiple: {
    type: Boolean,
    default: false,
  },
  metaKeySelection: {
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
  virtualScrollerOptions: {
    type: Object,
    default: null,
  },
  autoOptionFocus: {
    type: Boolean,
    default: true,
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
  filterIcon: {
    type: String,
    default: undefined,
  },
  striped: {
    type: Boolean,
    default: false,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
  fluid: {
    type: Boolean,
    default: null,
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
  'filter',
  'item-dblclick',
  'option-dblclick',
])

// Mirrors the original's `data()` state.
const filterValue = ref<any>(null)
const focused = ref(false)
const focusedOptionIndex = ref(-1)

// The original's instance-level (non-reactive) custom options — per-instance closure state.
let list: any = null
let virtualScroller: any = null
let optionTouched = false
let startRangeIndex = -1
let searchTimeout: any = null
let searchValue = ''

// Template refs: the hidden focusable sentinels (the original's $refs) and the
// component root (the original's `this.$el`).
const firstHiddenFocusableElement = ref<any>(null)
const lastHiddenFocusableElement = ref<any>(null)
const rootEl = ref<HTMLElement | null>(null)

// Style callbacks read $invalid/isSelected/focusedOptionIndex/getOptionIndex/
// isOptionDisabled through the facade; the exposed object is filled AFTER the
// call (lazy trap reads).
const styleExposed: Record<string, any> = {}

const base = useBaseEditableHolder(props, {
  style: ListboxStyle,
  exposed: styleExposed,
})

Object.assign(styleExposed, {
  $invalid: base.$invalid,
  isSelected,
  focusedOptionIndex,
  getOptionIndex,
  isOptionDisabled,
})

// Provide $pcListbox and $parentInstance (mirroring BaseListbox's provide topology)
provide('$pcListbox', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { d_value, $filled, writeValue, $id } = base

const searchFields = computed(() => props.filterFields || [props.optionLabel])
const optionsListFlat = computed(() => {
  return filterValue.value
    ? FilterService.filter(props.options, searchFields.value, filterValue.value, props.filterMatchMode, props.filterLocale)
    : props.options || []
})
const optionsListGroup = computed(() => {
  const filteredOptions: any[] = []

  ;(props.options || []).forEach((optionGroup: any) => {
    const optionGroupChildren = getOptionGroupChildren(optionGroup) || []
    const filteredChildren = filterValue.value
      ? FilterService.filter(optionGroupChildren, searchFields.value, filterValue.value, props.filterMatchMode, props.filterLocale)
      : optionGroupChildren

    if (filteredChildren?.length) {
      filteredOptions.push({ optionGroup, group: true }, ...filteredChildren)
    }
  })

  return filteredOptions
})
const visibleOptions = computed(() => props.optionGroupLabel ? optionsListGroup.value : optionsListFlat.value)
// @deprecated use $filled instead
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- deprecated computed on the Options API original instance (kept for API parity)
const hasSelectedOption = computed(() => isNotEmpty(d_value.value))
const equalityKey = computed(() => props.optionValue ? null : props.dataKey)
const filterMessageText = computed(() => props.filterMessage || base.hostInstance.$primevue.config.locale.searchMessage || '')
const emptyFilterMessageText = computed(() => props.emptyFilterMessage || base.hostInstance.$primevue.config.locale.emptySearchMessage || base.hostInstance.$primevue.config.locale.emptyFilterMessage || '')
const filterResultMessageText = computed(() => {
  return isNotEmpty(visibleOptions.value)
    ? filterMessageText.value.replaceAll('{0}', visibleOptions.value.length)
    : emptyFilterMessageText.value
})
const emptyMessageText = computed(() => props.emptyMessage || base.hostInstance.$primevue.config.locale.emptyMessage || '')
const selectionMessageText = computed(() => props.selectionMessage || base.hostInstance.$primevue.config.locale.selectionMessage || '')
const emptySelectionMessageText = computed(() => props.emptySelectionMessage || base.hostInstance.$primevue.config.locale.emptySelectionMessage || '')
const selectedMessageText = computed(() => {
  return $filled.value
    ? selectionMessageText.value.replaceAll('{0}', props.multiple ? d_value.value.length : '1')
    : emptySelectionMessageText.value
})
const focusedOptionId = computed(() => {
  return focusedOptionIndex.value !== -1
    ? `${$id.value}_${focusedOptionIndex.value}`
    : null
})
const ariaSetSize = computed(() => visibleOptions.value.filter((option: any) => !isOptionGroup(option)).length)
const virtualScrollerDisabled = computed(() => !props.virtualScrollerOptions)
const containerDataP = computed(() => {
  return cn({
    invalid: base.$invalid.value,
    disabled: props.disabled,
  })
})

watch(() => props.options, () => {
  autoUpdateModel()
})

onMounted(() => {
  autoUpdateModel()
})

function getOptionIndex(index: any, fn: any) {
  return virtualScrollerDisabled.value
    ? index
    : fn && fn(index).index
}

function getOptionLabel(option: any) {
  return props.optionLabel
    ? resolveFieldData(option, props.optionLabel)
    : typeof option === 'string' || typeof option === 'number' || typeof option === 'boolean'
      ? option
      : null
}

function getOptionValue(option: any) {
  return props.optionValue
    ? resolveFieldData(option, props.optionValue)
    : option
}

function getOptionRenderKey(option: any, index: any) {
  return `${props.dataKey
    ? resolveFieldData(option, props.dataKey)
    : getOptionLabel(option)}_${index}`
}

function getPTOptions(option: any, itemOptions: any, index: any, key: string) {
  return base.ptm(key, {
    context: {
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

function onFirstHiddenFocus() {
  focus(list)

  const firstFocusableEl = getFirstFocusableElement(rootEl.value!, ':not([data-p-hidden-focusable="true"])')

  lastHiddenFocusableElement.value.tabIndex = isElement(firstFocusableEl)
    ? undefined
    : -1
  firstHiddenFocusableElement.value.tabIndex = -1
}

function onLastHiddenFocus(event: any) {
  const relatedTarget = event.relatedTarget

  if (relatedTarget === list) {
    const firstFocusableEl = getFirstFocusableElement(rootEl.value!, ':not([data-p-hidden-focusable="true"])')

    focus(firstFocusableEl as HTMLElement)
    firstHiddenFocusableElement.value.tabIndex = undefined
  }
  else {
    focus(firstHiddenFocusableElement.value)
  }

  lastHiddenFocusableElement.value.tabIndex = -1
}

function onFocusout(event: any) {
  if (!rootEl.value!.contains(event.relatedTarget) && lastHiddenFocusableElement.value && firstHiddenFocusableElement.value) {
    lastHiddenFocusableElement.value.tabIndex = firstHiddenFocusableElement.value.tabIndex = undefined
  }
}

function onListFocus(event: any) {
  focused.value = true
  focusedOptionIndex.value = focusedOptionIndex.value !== -1
    ? focusedOptionIndex.value
    : props.autoOptionFocus
      ? findFirstFocusedOptionIndex()
      : findSelectedOptionIndex()
  autoUpdateModel()
  scrollInView(focusedOptionIndex.value)
  emit('focus', event)
}

function onListBlur(event: any) {
  focused.value = false
  focusedOptionIndex.value = startRangeIndex = -1
  searchValue = ''
  emit('blur', event)
}

function onListKeyDown(event: any) {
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
      onSpaceKey(event)
      break

    case 'Tab':
      // NOOP
      break

    case 'ShiftLeft':
    case 'ShiftRight':
      onShiftKey(event)
      break

    default:
      if (props.multiple && event.code === 'KeyA' && metaKey) {
        const value = visibleOptions.value.filter((option: any) => isValidOption(option)).map((option: any) => getOptionValue(option))

        updateModel(event, value)

        event.preventDefault()
        break
      }

      if (!metaKey && isPrintableCharacter(event.key)) {
        searchOptions(event, event.key)
        event.preventDefault()
      }

      break
  }
}

function onOptionSelect(event: any, option: any, index = -1) {
  if (props.disabled || isOptionDisabled(option)) {
    return
  }

  props.multiple
    ? onOptionSelectMultiple(event, option)
    : onOptionSelectSingle(event, option)
  optionTouched = false
  index !== -1 && (focusedOptionIndex.value = index)
}

function onOptionMouseDown(event: any, index: any) {
  changeFocusedOptionIndex(event, index)
}

function onOptionMouseMove(event: any, index: any) {
  if (props.focusOnHover && focused.value) {
    changeFocusedOptionIndex(event, index)
  }
}

function onOptionTouchEnd() {
  if (props.disabled) {
    return
  }

  optionTouched = true
}

function onOptionDblClick(event: any, item: any) {
  emit('item-dblclick', {
    originalEvent: event,
    value: item,
  })
  emit('option-dblclick', {
    originalEvent: event,
    value: item,
  })
}

function onOptionSelectSingle(event: any, option: any) {
  const selected = isSelected(option)
  let valueChanged = false
  let value: any = null
  const metaSelection = optionTouched ? false : props.metaKeySelection

  if (metaSelection) {
    const metaKey = event && (event.metaKey || event.ctrlKey)

    if (selected) {
      if (metaKey) {
        value = null
        valueChanged = true
      }
    }
    else {
      value = getOptionValue(option)
      valueChanged = true
    }
  }
  else {
    value = selected
      ? null
      : getOptionValue(option)
    valueChanged = true
  }

  if (valueChanged) {
    updateModel(event, value)
  }
}

function onOptionSelectMultiple(event: any, option: any) {
  const selected = isSelected(option)
  let value: any = null
  const metaSelection = optionTouched ? false : props.metaKeySelection

  if (metaSelection) {
    const metaKey = event.metaKey || event.ctrlKey

    if (selected) {
      value = metaKey
        ? removeOption(option)
        : [
            getOptionValue(option),
          ]
    }
    else {
      value = metaKey
        ? d_value.value || []
        : []
      value = [
        ...value,
        getOptionValue(option),
      ]
    }
  }
  else {
    value = selected
      ? removeOption(option)
      : [
          ...(d_value.value || []),
          getOptionValue(option),
        ]
  }

  updateModel(event, value)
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
      .map((option: any) => getOptionValue(option))

    updateModel(event, value)
  }
}

function onFilterChange(event: any) {
  emit('filter', { originalEvent: event, value: event.target.value, filterValue: visibleOptions.value })
  focusedOptionIndex.value = startRangeIndex = -1
}

function onFilterKeyDown(event: any) {
  switch (event.code) {
    case 'ArrowDown':
      onArrowDownKey(event)
      break

    case 'ArrowUp':
      onArrowUpKey(event)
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

    case 'ShiftLeft':
    case 'ShiftRight':
      onShiftKey(event)
      break

    default:
      break
  }
}

function onArrowDownKey(event: any) {
  const optionIndex = focusedOptionIndex.value !== -1
    ? findNextOptionIndex(focusedOptionIndex.value)
    : findFirstFocusedOptionIndex()

  if (props.multiple && event.shiftKey) {
    onOptionSelectRange(event, startRangeIndex, optionIndex)
  }

  changeFocusedOptionIndex(event, optionIndex)
  event.preventDefault()
}

function onArrowUpKey(event: any) {
  const optionIndex = focusedOptionIndex.value !== -1
    ? findPrevOptionIndex(focusedOptionIndex.value)
    : findLastFocusedOptionIndex()

  if (props.multiple && event.shiftKey) {
    onOptionSelectRange(event, optionIndex, startRangeIndex)
  }

  changeFocusedOptionIndex(event, optionIndex)
  event.preventDefault()
}

function onArrowLeftKey(event: any, pressedInInputText = false) {
  pressedInInputText && (focusedOptionIndex.value = -1)
}

function onHomeKey(event: any, pressedInInputText = false) {
  if (pressedInInputText) {
    const target = event.currentTarget

    if (event.shiftKey) {
      target.setSelectionRange(0, event.target.selectionStart)
    }
    else {
      target.setSelectionRange(0, 0)
      focusedOptionIndex.value = -1
    }
  }
  else {
    const metaKey = event.metaKey || event.ctrlKey
    const optionIndex = findFirstOptionIndex()

    if (props.multiple && event.shiftKey && metaKey) {
      onOptionSelectRange(event, optionIndex, startRangeIndex)
    }

    changeFocusedOptionIndex(event, optionIndex)
  }

  event.preventDefault()
}

function onEndKey(event: any, pressedInInputText = false) {
  if (pressedInInputText) {
    const target = event.currentTarget

    if (event.shiftKey) {
      target.setSelectionRange(event.target.selectionStart, target.value.length)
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

    if (props.multiple && event.shiftKey && metaKey) {
      onOptionSelectRange(event, startRangeIndex, optionIndex)
    }

    changeFocusedOptionIndex(event, optionIndex)
  }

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
  if (focusedOptionIndex.value !== -1) {
    if (props.multiple && event.shiftKey)
      onOptionSelectRange(event, focusedOptionIndex.value)
    else onOptionSelect(event, visibleOptions.value[focusedOptionIndex.value])
  }
}

function onSpaceKey(event: any) {
  event.preventDefault()
  onEnterKey(event)
}

function onShiftKey() {
  startRangeIndex = focusedOptionIndex.value
}

function isOptionMatched(option: any) {
  return isValidOption(option) && typeof getOptionLabel(option) === 'string' && getOptionLabel(option)?.toLocaleLowerCase(props.filterLocale).startsWith(searchValue.toLocaleLowerCase(props.filterLocale))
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

  if (props.multiple)
    return (d_value.value || []).some((value: any) => isEquals(value, optionValue))
  else return isEquals(d_value.value, optionValue)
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
  if ($filled.value) {
    if (props.multiple) {
      for (let index = d_value.value.length - 1; index >= 0; index--) {
        const value = d_value.value[index]
        const matchedOptionIndex = visibleOptions.value.findIndex((option: any) => isValidSelectedOption(option) && isEquals(value, getOptionValue(option)))

        if (matchedOptionIndex > -1)
          return matchedOptionIndex
      }
    }
    else {
      return visibleOptions.value.findIndex((option: any) => isValidSelectedOption(option))
    }
  }

  return -1
}

function findFirstSelectedOptionIndex() {
  return $filled.value
    ? visibleOptions.value.findIndex((option: any) => isValidSelectedOption(option))
    : -1
}

function findLastSelectedOptionIndex() {
  return $filled.value
    ? findLastIndex(visibleOptions.value, (option: any) => isValidSelectedOption(option))
    : -1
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

function findFirstFocusedOptionIndex() {
  const selectedIndex = findFirstSelectedOptionIndex()

  return selectedIndex < 0
    ? findFirstOptionIndex()
    : selectedIndex
}

function findLastFocusedOptionIndex() {
  const selectedIndex = findLastSelectedOptionIndex()

  return selectedIndex < 0
    ? findLastOptionIndex()
    : selectedIndex
}

function searchOptions(event: any, char: string) {
  searchValue = (searchValue || '') + char

  let optionIndex = -1

  if (isNotEmpty(searchValue)) {
    if (focusedOptionIndex.value !== -1) {
      optionIndex = visibleOptions.value.slice(focusedOptionIndex.value).findIndex((option: any) => isOptionMatched(option))
      optionIndex = optionIndex === -1
        ? visibleOptions.value.slice(0, focusedOptionIndex.value).findIndex((option: any) => isOptionMatched(option))
        : optionIndex + focusedOptionIndex.value
    }
    else {
      optionIndex = visibleOptions.value.findIndex((option: any) => isOptionMatched(option))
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

function removeOption(option: any) {
  return d_value.value.filter((val: any) => !equals(val, getOptionValue(option), equalityKey.value))
}

function changeFocusedOptionIndex(event: any, index: any) {
  if (focusedOptionIndex.value !== index) {
    focusedOptionIndex.value = index
    scrollInView()

    if (props.selectOnFocus && !props.multiple) {
      onOptionSelect(event, visibleOptions.value[index])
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
      element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
    }
    else if (!virtualScrollerDisabled.value) {
      virtualScroller && virtualScroller.scrollToIndex(index !== -1
        ? index
        : focusedOptionIndex.value)
    }
  })
}

function autoUpdateModel() {
  if (props.selectOnFocus && props.autoOptionFocus && !$filled.value && !props.multiple && focused.value) {
    focusedOptionIndex.value = findFirstFocusedOptionIndex()
    onOptionSelect(null, visibleOptions.value[focusedOptionIndex.value])
  }
}

function updateModel(event: any, value: any) {
  writeValue(value, event)
  emit('change', { originalEvent: event, value })
}

function listRef(el: any, contentRef: any) {
  list = el
  contentRef && contentRef(el) // For VirtualScroller
}

function virtualScrollerRef(el: any) {
  virtualScroller = el
}
</script>

<template>
  <div :id="$id" ref="rootEl" :class="base.cx('root')" :data-p="containerDataP" v-bind="base.ptmi('root')" @focusout="onFocusout">
    <span
      ref="firstHiddenFocusableElement"
      role="presentation"
      aria-hidden="true"
      class="p-hidden-accessible p-hidden-focusable"
      :tabindex="!disabled ? tabindex : -1"
      v-bind="base.ptm('hiddenFirstFocusableEl')"
      :data-p-hidden-accessible="true"
      :data-p-hidden-focusable="true"
      @focus="onFirstHiddenFocus"
    />
    <div v-if="$slots.header" :class="base.cx('header')" v-bind="base.ptm('header')">
      <slot name="header" :value="d_value" :options="visibleOptions" />
    </div>
    <div v-if="filter" :class="base.cx('header')" v-bind="base.ptm('header')">
      <IconField :unstyled="unstyled" :pt="base.ptm('pcFilterContainer')">
        <InputText
          v-model="filterValue"
          type="text"
          :class="base.cx('pcFilter')"
          :placeholder="filterPlaceholder"
          role="searchbox"
          autocomplete="off"
          :disabled="disabled"
          :unstyled="unstyled"
          :aria-owns="`${$id}_list`"
          :aria-activedescendant="focusedOptionId ?? undefined"
          :tabindex="!disabled && !focused ? tabindex : -1"
          :pt="base.ptm('pcFilter')"
          @input="onFilterChange"
          @keydown="onFilterKeyDown"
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
    <div :class="base.cx('listContainer')" :style="[{ 'max-height': virtualScrollerDisabled ? scrollHeight : '' }, listStyle]" v-bind="base.ptm('listContainer')">
      <VirtualScroller :ref="virtualScrollerRef" v-bind="virtualScrollerOptions" :items="visibleOptions" :style="[{ height: scrollHeight }, listStyle]" :tabindex="-1" :disabled="virtualScrollerDisabled" :pt="base.ptm('virtualScroller')">
        <template #content="{ styleClass, contentRef, items, getItemOptions, contentStyle, itemSize }">
          <ul
            :id="`${$id}_list`"
            :ref="(el) => listRef(el, contentRef)"
            :class="[base.cx('list'), styleClass]"
            :style="contentStyle"
            :tabindex="-1"
            role="listbox"
            :aria-multiselectable="multiple"
            :aria-label="ariaLabel"
            :aria-labelledby="ariaLabelledby"
            :aria-activedescendant="focused ? focusedOptionId : undefined"
            :aria-disabled="disabled"
            v-bind="base.ptm('list')"
            @focus="onListFocus"
            @blur="onListBlur"
            @keydown="onListKeyDown"
          >
            <template v-for="(option, i) of items" :key="getOptionRenderKey(option, getOptionIndex(i, getItemOptions))">
              <li v-if="isOptionGroup(option)" :id="`${$id}_${getOptionIndex(i, getItemOptions)}`" :style="{ height: itemSize ? `${itemSize}px` : undefined }" :class="base.cx('optionGroup')" role="option" v-bind="base.ptm('optionGroup')">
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
                v-bind="getPTOptions(option, getItemOptions, i, 'option')"
                :data-p-selected="!checkmark && isSelected(option)"
                :data-p-focused="focusedOptionIndex === getOptionIndex(i, getItemOptions)"
                :data-p-disabled="isOptionDisabled(option)"
                @click="onOptionSelect($event, option, getOptionIndex(i, getItemOptions))"
                @mousedown="onOptionMouseDown($event, getOptionIndex(i, getItemOptions))"
                @mousemove="onOptionMouseMove($event, getOptionIndex(i, getItemOptions))"
                @touchend="onOptionTouchEnd()"
                @dblclick="onOptionDblClick($event, option)"
              >
                <template v-if="checkmark">
                  <CheckIcon v-if="isSelected(option)" :class="base.cx('optionCheckIcon')" v-bind="base.ptm('optionCheckIcon')" />
                  <BlankIcon v-else :class="base.cx('optionBlankIcon')" v-bind="base.ptm('optionBlankIcon')" />
                </template>
                <slot name="option" :option="option" :selected="isSelected(option)" :index="getOptionIndex(i, getItemOptions)">
                  {{ getOptionLabel(option) }}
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
      ref="lastHiddenFocusableElement"
      role="presentation"
      aria-hidden="true"
      class="p-hidden-accessible p-hidden-focusable"
      :tabindex="!disabled ? tabindex : -1"
      v-bind="base.ptm('hiddenLastFocusableEl')"
      :data-p-hidden-accessible="true"
      :data-p-hidden-focusable="true"
      @focus="onLastHiddenFocus"
    />
  </div>
</template>
