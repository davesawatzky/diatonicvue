<script setup lang="ts">
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps } from '@diatonicvue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@diatonicvue/core/usebaseinput'
import AngleDownIcon from '@diatonicvue/icons/angledown'
import AngleUpIcon from '@diatonicvue/icons/angleup'
import TimesIcon from '@diatonicvue/icons/times'
import { cn } from 'diatonicuix/utils'
import { clearSelection, getSelection } from 'diatonicuix/utils/dom'
import { isEmpty, isNotEmpty } from 'diatonicuix/utils/object'
import InputNumberStyle from 'diatonicvue/inputnumber/style'
import InputText from 'diatonicvue/inputtext'
import { computed, onMounted, provide, ref, watch } from 'vue'

defineOptions({
  name: 'InputNumber',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
  format: {
    type: Boolean,
    default: true,
  },
  showButtons: {
    type: Boolean,
    default: false,
  },
  buttonLayout: {
    type: String,
    default: 'stacked',
  },
  incrementButtonClass: {
    type: String,
    default: null,
  },
  decrementButtonClass: {
    type: String,
    default: null,
  },
  incrementButtonIcon: {
    type: String,
    default: undefined,
  },
  incrementIcon: {
    type: String,
    default: undefined,
  },
  decrementButtonIcon: {
    type: String,
    default: undefined,
  },
  decrementIcon: {
    type: String,
    default: undefined,
  },
  locale: {
    type: String,
    default: undefined,
  },
  localeMatcher: {
    type: String,
    default: undefined,
  },
  mode: {
    type: String,
    default: 'decimal',
  },
  prefix: {
    type: String,
    default: null,
  },
  suffix: {
    type: String,
    default: null,
  },
  currency: {
    type: String,
    default: undefined,
  },
  currencyDisplay: {
    type: String,
    default: undefined,
  },
  useGrouping: {
    type: Boolean,
    default: true,
  },
  minFractionDigits: {
    type: Number,
    default: undefined,
  },
  maxFractionDigits: {
    type: Number,
    default: undefined,
  },
  roundingMode: {
    type: String,
    default: 'halfExpand',
    validator(value) {
      return [
        'ceil',
        'floor',
        'expand',
        'trunc',
        'halfCeil',
        'halfFloor',
        'halfExpand',
        'halfTrunc',
        'halfEven',
      ].includes(value as string)
    },
  },
  min: {
    type: Number,
    default: null,
  },
  max: {
    type: Number,
    default: null,
  },
  step: {
    type: Number,
    default: 1,
  },
  allowEmpty: {
    type: Boolean,
    default: true,
  },
  highlightOnFocus: {
    type: Boolean,
    default: false,
  },
  showClear: {
    type: Boolean,
    default: false,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  placeholder: {
    type: String,
    default: null,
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
  ariaLabelledby: {
    type: String,
    default: null,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
  required: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'input',
  'focus',
  'blur',
])

// Style callbacks read $invalid/$filled/$fluid/focused/maxBoundry()/minBoundry()
// through the facade; the exposed object is filled after the call (the facade
// reads `options.exposed` lazily on every access, unwrapping refs).
const styleExposed: Record<string, unknown> = {}

const base = useBaseInput(props, {
  style: InputNumberStyle,
  exposed: styleExposed,
})

// @deprecated since v4.2.0 (originally `data()`; declared in InputNumber.d.ts)
const d_modelValue = ref(base.d_value.value)
const focused = ref(false)

Object.assign(styleExposed, {
  $filled: base.$filled,
  $invalid: base.$invalid,
  $fluid: base.$fluid,
  focused,
  maxBoundry,
  minBoundry,
})

// Provide $pcInputNumber and $parentInstance (mirroring BaseInputNumber's provide topology)
provide('$pcInputNumber', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { d_value, writeValue } = base

// Template refs (originally `this.$refs.input` / `this.$refs.clearIcon`) —
// component instances; `$el` is the underlying DOM node (InputText renders a
// root <input>, TimesIcon a root element). Typed by the actual use surface.
const input = ref<{ $el: HTMLInputElement } | null>(null)
const clearIcon = ref<{ $el: HTMLElement } | null>(null)

// Legacy custom options (originally non-reactive component options — per-instance
// closure state here; `lastValue` was not declared on the Options API instance either).
let numberFormat: Intl.NumberFormat
let _numeral: RegExp
let _decimal: RegExp
let _group: RegExp
let _minusSign: RegExp
let _currency: RegExp
let _suffix: RegExp
let _prefix: RegExp
let _index: (d: string) => number | undefined
let groupChar = ''
let isSpecialChar: boolean | null = null
let prefixChar: string | null = null
let suffixChar: string | null = null
let timer: ReturnType<typeof setTimeout> | undefined
let lastValue: string | undefined

const upButtonListeners = computed(() => {
  return {
    mousedown: (event: MouseEvent) => onUpButtonMouseDown(event),
    mouseup: () => onUpButtonMouseUp(),
    mouseleave: () => onUpButtonMouseLeave(),
    keydown: (event: KeyboardEvent) => onUpButtonKeyDown(event),
    keyup: () => onUpButtonKeyUp(),
  }
})

const downButtonListeners = computed(() => {
  return {
    mousedown: (event: MouseEvent) => onDownButtonMouseDown(event),
    mouseup: () => onDownButtonMouseUp(),
    mouseleave: () => onDownButtonMouseLeave(),
    keydown: (event: KeyboardEvent) => onDownButtonKeyDown(event),
    keyup: () => onDownButtonKeyUp(),
  }
})

const formattedValue = computed(() => {
  const val = !d_value.value && !props.allowEmpty
    ? 0
    : d_value.value

  return formatValue(val)
})

// Originally a computed over the non-reactive `numberFormat` custom option
// (so it cached the first value forever); a plain function returning the
// current formatter matches the declared API
// (InputNumber.d.ts: `getFormatter: () => Intl.NumberFormat | undefined`).
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- public method in the Options API original (kept for API parity)
function getFormatter() {
  return numberFormat
}

const dataP = computed(() => {
  return cn({
    invalid: base.$invalid.value,
    fluid: base.$fluid.value,
    filled: base.$variant.value === 'filled',
    [props.size]: props.size,
    [props.buttonLayout]: props.showButtons && props.buttonLayout,
  })
})

// Watchers (mirroring the Options API `watch` option; d_value is immediate)
watch(() => d_value.value, (newValue) => {
  // @deprecated since v4.2.0
  d_modelValue.value = newValue

  if (clearIcon.value?.$el?.style) {
    clearIcon.value.$el.style.display = isEmpty(newValue)
      ? 'none'
      : 'block'
  }
}, { immediate: true })

watch(() => props.locale, (newValue, oldValue) => updateConstructParser(newValue, oldValue))
watch(() => props.localeMatcher, (newValue, oldValue) => updateConstructParser(newValue, oldValue))
watch(() => props.mode, (newValue, oldValue) => updateConstructParser(newValue, oldValue))
watch(() => props.currency, (newValue, oldValue) => updateConstructParser(newValue, oldValue))
watch(() => props.currencyDisplay, (newValue, oldValue) => updateConstructParser(newValue, oldValue))
watch(() => props.useGrouping, (newValue, oldValue) => updateConstructParser(newValue, oldValue))
watch(() => props.minFractionDigits, (newValue, oldValue) => updateConstructParser(newValue, oldValue))
watch(() => props.maxFractionDigits, (newValue, oldValue) => updateConstructParser(newValue, oldValue))
watch(() => props.suffix, (newValue, oldValue) => updateConstructParser(newValue, oldValue))
watch(() => props.prefix, (newValue, oldValue) => updateConstructParser(newValue, oldValue))

// created() equivalent — the composable fires its created hooks after its own
// immediate watchers; constructParser runs last (Options API order).
constructParser()

onMounted(() => {
  if (clearIcon.value?.$el?.style) {
    clearIcon.value.$el.style.display = !base.$filled.value
      ? 'none'
      : 'block'
  }
})

function getOptions() {
  return {
    localeMatcher: props.localeMatcher,
    style: props.mode,
    currency: props.currency,
    currencyDisplay: props.currencyDisplay,
    useGrouping: props.useGrouping,
    minimumFractionDigits: props.minFractionDigits,
    maximumFractionDigits: props.maxFractionDigits,
    roundingMode: props.roundingMode,
  }
}

function constructParser() {
  numberFormat = new Intl.NumberFormat(props.locale, getOptions() as Intl.NumberFormatOptions)
  const numerals = [
    ...new Intl.NumberFormat(props.locale, { useGrouping: false }).format(9876543210),
  ].reverse()
  const index = new Map(numerals.map((d, i) => [d, i]))

  _numeral = new RegExp(`[${numerals.join('')}]`, 'g')
  _group = getGroupingExpression()
  _minusSign = getMinusSignExpression()
  _currency = getCurrencyExpression()
  _decimal = getDecimalExpression()
  _suffix = getSuffixExpression()
  _prefix = getPrefixExpression()
  _index = (d: string) => index.get(d)
}

function updateConstructParser(newValue: unknown, oldValue: unknown) {
  if (newValue !== oldValue) {
    constructParser()
  }
}

function escapeRegExp(text: string) {
  return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')
}

function getDecimalExpression() {
  const formatter = new Intl.NumberFormat(props.locale, {
    ...getOptions(),
    useGrouping: false,
  } as Intl.NumberFormatOptions)
  const formatted = formatter.format(1.1)

  if (formatted === formatter.format(1)) {
    return /[^\s\S]/g
  }

  return new RegExp(`[${formatted.replace(_currency, '').trim().replace(_numeral, '')}]`, 'g')
}

function getGroupingExpression() {
  const formatter = new Intl.NumberFormat(props.locale, { useGrouping: true })

  groupChar = formatter.format(1000000).trim().replace(_numeral, '').charAt(0)

  if (!groupChar) {
    return /[^\s\S]/g
  }

  return new RegExp(`[${escapeRegExp(groupChar)}]`, 'g')
}

function getMinusSignExpression() {
  const formatter = new Intl.NumberFormat(props.locale, { useGrouping: false })

  return new RegExp(`[${formatter.format(-1).trim().replace(_numeral, '')}]`, 'g')
}

function getCurrencyExpression() {
  if (props.currency) {
    const formatter = new Intl.NumberFormat(props.locale, {
      style: 'currency',
      currency: props.currency,
      currencyDisplay: props.currencyDisplay,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      roundingMode: props.roundingMode,
    } as Intl.NumberFormatOptions)

    return new RegExp(`[${formatter.format(1).replace(/\s/g, '').replace(_numeral, '').replace(_group, '')}]`, 'g')
  }

  return /[^\s\S]/g
}

function getPrefixExpression() {
  if (props.prefix) {
    prefixChar = props.prefix
  }
  else {
    const formatter = new Intl.NumberFormat(props.locale, { style: props.mode, currency: props.currency, currencyDisplay: props.currencyDisplay } as Intl.NumberFormatOptions)

    prefixChar = formatter.format(1).split('1')[0]
  }

  return new RegExp(`${escapeRegExp(prefixChar || '')}`, 'g')
}

function getSuffixExpression() {
  if (props.suffix) {
    suffixChar = props.suffix
  }
  else {
    const formatter = new Intl.NumberFormat(props.locale, {
      style: props.mode,
      currency: props.currency,
      currencyDisplay: props.currencyDisplay,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      roundingMode: props.roundingMode,
    } as Intl.NumberFormatOptions)

    suffixChar = formatter.format(1).split('1')[1]
  }

  return new RegExp(`${escapeRegExp(suffixChar || '')}`, 'g')
}

function formatValue(value: number | string | null | undefined): string {
  if (value != null) {
    if (value === '-') {
      // Minus sign
      return value
    }

    if (props.format) {
      const formatter = new Intl.NumberFormat(props.locale, getOptions() as Intl.NumberFormatOptions)
      let formattedValue = formatter.format(value as number)

      if (props.prefix) {
        formattedValue = props.prefix + formattedValue
      }

      if (props.suffix) {
        formattedValue = formattedValue + props.suffix
      }

      return formattedValue
    }

    return value.toString()
  }

  return ''
}

function parseValue(text: string) {
  const filteredText = text
    .replace(_suffix, '')
    .replace(_prefix, '')
    .trim()
    .replace(/\s/g, '')
    .replace(_currency, '')
    .replace(_group, '')
    .replace(_minusSign, '-')
    .replace(_decimal, '.')
    .replace(_numeral, _index as unknown as (substring: string) => string)

  if (filteredText) {
    if (filteredText === '-')
    // Minus sign
      return filteredText

    const parsedValue = +filteredText

    return isNaN(parsedValue)
      ? null
      : parsedValue
  }

  return null
}

function repeat(event: Event, interval: number | null, dir: number) {
  if (props.readonly) {
    return
  }

  const i = interval || 500

  clearTimer()
  timer = setTimeout(() => {
    repeat(event, 40, dir)
  }, i)

  spin(event, dir)
}

function addWithPrecision(base: number, increment: number) {
  const baseStr = base.toString()
  const stepStr = increment.toString()

  const baseDecimalPlaces = baseStr.includes('.')
    ? baseStr.split('.')[1].length
    : 0
  const stepDecimalPlaces = stepStr.includes('.')
    ? stepStr.split('.')[1].length
    : 0

  const maxDecimalPlaces = Math.max(baseDecimalPlaces, stepDecimalPlaces)
  const precision = 10 ** maxDecimalPlaces

  return Math.round((base + increment) * precision) / precision
}

function spin(event: Event, dir: number) {
  if (input.value) {
    const step = props.step * dir
    const currentValue = parseValue(input.value.$el.value) || 0
    const newValue = validateValue(addWithPrecision(currentValue as number, step))

    updateInput(newValue, null, 'spin')
    updateModel(event, newValue)

    handleOnInput(event, currentValue, newValue)
  }
}

function onUpButtonMouseDown(event: MouseEvent) {
  if (!props.disabled) {
    input.value!.$el.focus()
    repeat(event, null, 1)
    event.preventDefault()
  }
}

function onUpButtonMouseUp() {
  if (!props.disabled) {
    clearTimer()
  }
}

function onUpButtonMouseLeave() {
  if (!props.disabled) {
    clearTimer()
  }
}

function onUpButtonKeyUp() {
  if (!props.disabled) {
    clearTimer()
  }
}

function onUpButtonKeyDown(event: KeyboardEvent) {
  if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') {
    repeat(event, null, 1)
  }
}

function onDownButtonMouseDown(event: MouseEvent) {
  if (!props.disabled) {
    input.value!.$el.focus()
    repeat(event, null, -1)
    event.preventDefault()
  }
}

function onDownButtonMouseUp() {
  if (!props.disabled) {
    clearTimer()
  }
}

function onDownButtonMouseLeave() {
  if (!props.disabled) {
    clearTimer()
  }
}

function onDownButtonKeyUp() {
  if (!props.disabled) {
    clearTimer()
  }
}

function onDownButtonKeyDown(event: KeyboardEvent) {
  if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') {
    repeat(event, null, -1)
  }
}

function onUserInput() {
  if (isSpecialChar) {
    input.value!.$el.value = lastValue!
  }

  isSpecialChar = false
}

function onInputKeyDown(event: KeyboardEvent) {
  if (props.readonly) {
    return
  }

  // block composition input
  if (event.isComposing) {
    return
  }

  if (event.altKey || event.ctrlKey || event.metaKey) {
    isSpecialChar = true
    lastValue = input.value!.$el.value

    return
  }

  lastValue = (event.target as HTMLInputElement).value

  let selectionStart = (event.target as HTMLInputElement).selectionStart!
  const selectionEnd = (event.target as HTMLInputElement).selectionEnd!
  const selectionRange = selectionEnd - selectionStart
  const inputValue = (event.target as HTMLInputElement).value
  let newValueStr: string | number | null = null
  const code = event.code || event.key

  switch (code) {
    case 'ArrowUp':
      spin(event, 1)
      event.preventDefault()
      break

    case 'ArrowDown':
      spin(event, -1)
      event.preventDefault()
      break

    case 'ArrowLeft':
      if (selectionRange > 1) {
        const cursorPosition = isNumeralChar(inputValue.charAt(selectionStart))
          ? selectionStart + 1
          : selectionStart + 2

        input.value!.$el.setSelectionRange(cursorPosition, cursorPosition)
      }
      else if (!isNumeralChar(inputValue.charAt(selectionStart - 1))) {
        event.preventDefault()
      }

      break

    case 'ArrowRight':
      if (selectionRange > 1) {
        const cursorPosition = selectionEnd - 1

        input.value!.$el.setSelectionRange(cursorPosition, cursorPosition)
      }
      else if (!isNumeralChar(inputValue.charAt(selectionStart))) {
        event.preventDefault()
      }

      break

    case 'Tab':
    case 'Enter':
    case 'NumpadEnter':
      newValueStr = validateValue(parseValue(inputValue))
      input.value!.$el.value = formatValue(newValueStr)
      input.value!.$el.setAttribute('aria-valuenow', newValueStr as string)
      updateModel(event, newValueStr)
      break

    case 'Backspace': {
      event.preventDefault()

      if (selectionStart === selectionEnd) {
        if (selectionStart >= inputValue.length && suffixChar !== null) {
          selectionStart = inputValue.length - suffixChar.length
          input.value!.$el.setSelectionRange(selectionStart, selectionStart)
        }

        const deleteChar = inputValue.charAt(selectionStart - 1)
        const { decimalCharIndex, decimalCharIndexWithoutPrefix } = getDecimalCharIndexes(inputValue)

        if (isNumeralChar(deleteChar)) {
          const decimalLength = getDecimalLength(inputValue)

          if (_group.test(deleteChar)) {
            _group.lastIndex = 0
            newValueStr = inputValue.slice(0, selectionStart - 2) + inputValue.slice(selectionStart - 1)
          }
          else if (_decimal.test(deleteChar)) {
            _decimal.lastIndex = 0

            if (decimalLength) {
              input.value!.$el.setSelectionRange(selectionStart - 1, selectionStart - 1)
            }
            else {
              newValueStr = inputValue.slice(0, selectionStart - 1) + inputValue.slice(selectionStart)
            }
          }
          else if (decimalCharIndex > 0 && selectionStart > decimalCharIndex) {
            const insertedText = isDecimalMode() && (props.minFractionDigits || 0) < decimalLength
              ? ''
              : '0'

            newValueStr = inputValue.slice(0, selectionStart - 1) + insertedText + inputValue.slice(selectionStart)
          }
          else if (decimalCharIndexWithoutPrefix === 1) {
            newValueStr = `${inputValue.slice(0, selectionStart - 1)}0${inputValue.slice(selectionStart)}`
            newValueStr = Number(parseValue(newValueStr)!) > 0
              ? newValueStr
              : ''
          }
          else {
            newValueStr = inputValue.slice(0, selectionStart - 1) + inputValue.slice(selectionStart)
          }
        }

        updateValue(event, newValueStr, null, 'delete-single')
      }
      else {
        newValueStr = deleteRange(inputValue, selectionStart, selectionEnd)
        updateValue(event, newValueStr, null, 'delete-range')
      }

      break
    }

    case 'Delete':
      event.preventDefault()

      if (selectionStart === selectionEnd) {
        const deleteChar = inputValue.charAt(selectionStart)
        const { decimalCharIndex, decimalCharIndexWithoutPrefix } = getDecimalCharIndexes(inputValue)

        if (isNumeralChar(deleteChar)) {
          const decimalLength = getDecimalLength(inputValue)

          if (_group.test(deleteChar)) {
            _group.lastIndex = 0
            newValueStr = inputValue.slice(0, selectionStart) + inputValue.slice(selectionStart + 2)
          }
          else if (_decimal.test(deleteChar)) {
            _decimal.lastIndex = 0

            if (decimalLength) {
              input.value!.$el.setSelectionRange(selectionStart + 1, selectionStart + 1)
            }
            else {
              newValueStr = inputValue.slice(0, selectionStart) + inputValue.slice(selectionStart + 1)
            }
          }
          else if (decimalCharIndex > 0 && selectionStart > decimalCharIndex) {
            const insertedText = isDecimalMode() && (props.minFractionDigits || 0) < decimalLength
              ? ''
              : '0'

            newValueStr = inputValue.slice(0, selectionStart) + insertedText + inputValue.slice(selectionStart + 1)
          }
          else if (decimalCharIndexWithoutPrefix === 1) {
            newValueStr = `${inputValue.slice(0, selectionStart)}0${inputValue.slice(selectionStart + 1)}`
            newValueStr = Number(parseValue(newValueStr)!) > 0
              ? newValueStr
              : ''
          }
          else {
            newValueStr = inputValue.slice(0, selectionStart) + inputValue.slice(selectionStart + 1)
          }
        }

        updateValue(event, newValueStr, null, 'delete-back-single')
      }
      else {
        newValueStr = deleteRange(inputValue, selectionStart, selectionEnd)
        updateValue(event, newValueStr, null, 'delete-range')
      }

      break

    case 'Home':
      event.preventDefault()

      if (isNotEmpty(props.min)) {
        updateModel(event, props.min)
      }

      break

    case 'End':
      event.preventDefault()

      if (isNotEmpty(props.max)) {
        updateModel(event, props.max)
      }

      break

    default:
      break
  }
}

function onInputKeyPress(event: KeyboardEvent) {
  if (props.readonly) {
    return
  }

  const char = event.key
  // Locals renamed to avoid shadowing the isDecimalSign/isMinusSign helpers
  // (the Options API original could reuse the method names freely).
  const decimalSign = isDecimalSign(char)
  const minusSign = isMinusSign(char)

  if (event.code !== 'Enter') {
    event.preventDefault()
  }

  if ((Number(char) >= 0 && Number(char) <= 9) || minusSign || decimalSign) {
    insert(event, char, { isDecimalSign: decimalSign, isMinusSign: minusSign })
  }
}

function onPaste(event: ClipboardEvent) {
  if (props.readonly || props.disabled) {
    return
  }

  event.preventDefault()
  const data = (event.clipboardData || (window as unknown as { clipboardData: DataTransfer }).clipboardData).getData('Text')

  if (props.inputId === 'integeronly' && /[^\d-]/.test(data)) {
    return
  }

  if (data) {
    const filteredData = parseValue(data)

    if (filteredData != null) {
      insert(event, filteredData.toString())
    }
  }
}

function onClearClick(event: MouseEvent) {
  updateModel(event, null)
  input.value!.$el.focus()
}

function allowMinusSign() {
  return props.min === null || props.min < 0
}

function isMinusSign(char: string) {
  if (_minusSign.test(char) || char === '-') {
    _minusSign.lastIndex = 0

    return true
  }

  return false
}

function isDecimalSign(char: string) {
  if ((props.locale?.includes('fr') && ['.', ','].includes(char)) || _decimal.test(char)) {
    _decimal.lastIndex = 0

    return true
  }

  return false
}

function isDecimalMode() {
  return props.mode === 'decimal'
}

function getDecimalCharIndexes(val: string) {
  const decimalCharIndex = val.search(_decimal)

  _decimal.lastIndex = 0

  const filteredVal = val.replace(_prefix, '').trim().replace(/\s/g, '').replace(_currency, '')
  const decimalCharIndexWithoutPrefix = filteredVal.search(_decimal)

  _decimal.lastIndex = 0

  return { decimalCharIndex, decimalCharIndexWithoutPrefix }
}

function getCharIndexes(val: string) {
  const decimalCharIndex = val.search(_decimal)

  _decimal.lastIndex = 0
  const minusCharIndex = val.search(_minusSign)

  _minusSign.lastIndex = 0
  const suffixCharIndex = val.search(_suffix)

  _suffix.lastIndex = 0
  const currencyCharIndex = val.search(_currency)

  _currency.lastIndex = 0

  return {
    decimalCharIndex,
    minusCharIndex,
    suffixCharIndex,
    currencyCharIndex,
  }
}

function insert(event: Event, text: string, sign = { isDecimalSign: false, isMinusSign: false }) {
  const minusCharIndexOnText = text.search(_minusSign)

  _minusSign.lastIndex = 0

  if (!allowMinusSign() && minusCharIndexOnText !== -1) {
    return
  }

  const selectionStart = input.value!.$el.selectionStart!
  const selectionEnd = input.value!.$el.selectionEnd!
  const inputValue = input.value!.$el.value.trim()
  const { decimalCharIndex, minusCharIndex, suffixCharIndex, currencyCharIndex } = getCharIndexes(inputValue)
  let newValueStr: string

  if (sign.isMinusSign) {
    const isNewMinusSign = minusCharIndex === -1

    if (selectionStart === 0 || selectionStart === currencyCharIndex + 1) {
      newValueStr = inputValue

      if (isNewMinusSign || selectionEnd !== 0) {
        newValueStr = insertText(inputValue, text, 0, selectionEnd)
      }

      updateValue(event, newValueStr, text, 'insert')
    }
  }
  else if (sign.isDecimalSign) {
    if (decimalCharIndex > 0 && selectionStart === decimalCharIndex) {
      updateValue(event, inputValue, text, 'insert')
    }
    else if (decimalCharIndex > selectionStart && decimalCharIndex < selectionEnd) {
      newValueStr = insertText(inputValue, text, selectionStart, selectionEnd)
      updateValue(event, newValueStr, text, 'insert')
    }
    else if (decimalCharIndex === -1 && props.maxFractionDigits) {
      newValueStr = insertText(inputValue, text, selectionStart, selectionEnd)
      updateValue(event, newValueStr, text, 'insert')
    }
  }
  else {
    const maxFractionDigits = numberFormat.resolvedOptions().maximumFractionDigits as number
    const operation = selectionStart !== selectionEnd
      ? 'range-insert'
      : 'insert'

    if (decimalCharIndex > 0 && selectionStart > decimalCharIndex) {
      if (selectionStart + text.length - (decimalCharIndex + 1) <= maxFractionDigits) {
        const charIndex = currencyCharIndex >= selectionStart
          ? currencyCharIndex - 1
          : suffixCharIndex >= selectionStart
            ? suffixCharIndex
            : inputValue.length

        newValueStr = inputValue.slice(0, selectionStart) + text + inputValue.slice(selectionStart + text.length, charIndex) + inputValue.slice(charIndex)
        updateValue(event, newValueStr, text, operation)
      }
    }
    else {
      newValueStr = insertText(inputValue, text, selectionStart, selectionEnd)
      updateValue(event, newValueStr, text, operation)
    }
  }
}

function insertText(value: string, text: string, start: number, end: number) {
  const textSplit = text === '.'
    ? text
    : text.split('.')

  if (textSplit.length === 2) {
    const decimalCharIndex = value.slice(start, end).search(_decimal)

    _decimal.lastIndex = 0

    return decimalCharIndex > 0
      ? value.slice(0, start) + formatValue(text) + value.slice(end)
      : formatValue(text) || value
  }
  else if (end - start === value.length) {
    return formatValue(text)
  }
  else if (start === 0) {
    return text + value.slice(end)
  }
  else if (end === value.length) {
    return value.slice(0, start) + text
  }
  else {
    return value.slice(0, start) + text + value.slice(end)
  }
}

function deleteRange(value: string, start: number, end: number) {
  let newValueStr: string

  if (end - start === value.length)
    newValueStr = ''
  else if (start === 0)
    newValueStr = value.slice(end)
  else if (end === value.length)
    newValueStr = value.slice(0, start)
  else newValueStr = value.slice(0, start) + value.slice(end)

  return newValueStr
}

function initCursor() {
  let selectionStart = input.value!.$el.selectionStart!
  let inputValue = input.value!.$el.value
  const valueLength = inputValue.length
  let index: number | null = null

  // remove prefix
  const prefixLength = (prefixChar || '').length

  inputValue = inputValue.replace(_prefix, '')
  selectionStart = selectionStart - prefixLength

  let char = inputValue.charAt(selectionStart)

  if (isNumeralChar(char)) {
    return selectionStart + prefixLength
  }

  // left
  let i = selectionStart - 1

  while (i >= 0) {
    char = inputValue.charAt(i)

    if (isNumeralChar(char)) {
      index = i + prefixLength
      break
    }
    else {
      i--
    }
  }

  if (index !== null) {
    input.value!.$el.setSelectionRange(index + 1, index + 1)
  }
  else {
    i = selectionStart

    while (i < valueLength) {
      char = inputValue.charAt(i)

      if (isNumeralChar(char)) {
        index = i + prefixLength
        break
      }
      else {
        i++
      }
    }

    if (index !== null) {
      input.value!.$el.setSelectionRange(index, index)
    }
  }

  return index || 0
}

function onInputClick() {
  const currentValue = input.value!.$el.value

  if (!props.readonly && currentValue !== getSelection()) {
    initCursor()
  }
}

function isNumeralChar(char: string) {
  if (char.length === 1 && (_numeral.test(char) || _decimal.test(char) || _group.test(char) || _minusSign.test(char))) {
    resetRegex()

    return true
  }

  return false
}

function resetRegex() {
  _numeral.lastIndex = 0
  _decimal.lastIndex = 0
  _group.lastIndex = 0
  _minusSign.lastIndex = 0
}

function updateValue(event: Event, valueStr: string | number | null, insertedValueStr: string | null, operation: 'insert' | 'range-insert' | 'delete-single' | 'delete-range' | 'delete-back-single') {
  const currentValue = input.value!.$el.value
  let newValue: string | number | null = null

  if (valueStr != null) {
    newValue = parseValue(valueStr as string)
    newValue = !newValue && !props.allowEmpty
      ? 0
      : newValue
    updateInput(newValue, insertedValueStr, operation, valueStr)

    handleOnInput(event, currentValue, newValue)
  }
}

function handleOnInput(event: Event, currentValue: string | number, newValue: string | number | null) {
  if (isValueChanged(currentValue, newValue)) {
    emit('input', { originalEvent: event, value: newValue, formattedValue: currentValue })
    base.formField.value.onInput?.({ originalEvent: event, value: newValue })
  }
}

function isValueChanged(currentValue: string | number, newValue: string | number | null) {
  if (newValue === null && currentValue !== null) {
    return true
  }

  if (newValue != null) {
    const parsedCurrentValue = typeof currentValue === 'string'
      ? parseValue(currentValue)
      : currentValue

    return newValue !== parsedCurrentValue
  }

  return false
}

function validateValue(value: string | number | null) {
  if (value === '-' || value == null) {
    return null
  }

  if (props.min != null && (value as number) < props.min) {
    return props.min
  }

  if (props.max != null && (value as number) > props.max) {
    return props.max
  }

  return value
}

function updateInput(value: string | number | null, insertedValueStr: string | null, operation: 'insert' | 'range-insert' | 'delete-single' | 'delete-range' | 'delete-back-single' | 'spin', valueStr?: string | number | null) {
  insertedValueStr = insertedValueStr || ''

  const inputValue = input.value!.$el.value
  let newValue = formatValue(value)
  const currentLength = inputValue.length

  if (newValue !== valueStr) {
    newValue = concatValues(newValue, valueStr as string)
  }

  if (currentLength === 0) {
    input.value!.$el.value = newValue
    input.value!.$el.setSelectionRange(0, 0)
    const index = initCursor()
    const selectionEnd = index + insertedValueStr.length

    input.value!.$el.setSelectionRange(selectionEnd, selectionEnd)
  }
  else {
    const selectionStart = input.value!.$el.selectionStart!
    let selectionEnd = input.value!.$el.selectionEnd!

    input.value!.$el.value = newValue
    const newLength = newValue.length

    if (operation === 'range-insert') {
      const startValue = parseValue((inputValue || '').slice(0, selectionStart))
      const startValueStr = startValue !== null
        ? startValue.toString()
        : ''
      const escapedGroupChar = escapeRegExp(groupChar)
      const startExpr = startValueStr.split('').join(`(${escapedGroupChar})?`)
      const sRegex = new RegExp(startExpr, 'g')

      sRegex.test(newValue)

      const tExpr = insertedValueStr.split('').join(`(${escapedGroupChar})?`)
      const tRegex = new RegExp(tExpr, 'g')

      tRegex.test(newValue.slice(sRegex.lastIndex))

      selectionEnd = sRegex.lastIndex + tRegex.lastIndex
      input.value!.$el.setSelectionRange(selectionEnd, selectionEnd)
    }
    else if (newLength === currentLength) {
      if (operation === 'insert' || operation === 'delete-back-single') {
        input.value!.$el.setSelectionRange(selectionEnd + 1, selectionEnd + 1)
      }
      else if (operation === 'delete-single') {
        input.value!.$el.setSelectionRange(selectionEnd - 1, selectionEnd - 1)
      }
      else if (operation === 'delete-range' || operation === 'spin') {
        input.value!.$el.setSelectionRange(selectionEnd, selectionEnd)
      }
    }
    else if (operation === 'delete-back-single') {
      const prevChar = inputValue.charAt(selectionEnd - 1)
      const nextChar = inputValue.charAt(selectionEnd)
      const diff = currentLength - newLength
      const isGroupChar = _group.test(nextChar)

      if (isGroupChar && diff === 1) {
        selectionEnd += 1
      }
      else if (!isGroupChar && isNumeralChar(prevChar)) {
        selectionEnd += -1 * diff + 1
      }

      _group.lastIndex = 0
      input.value!.$el.setSelectionRange(selectionEnd, selectionEnd)
    }
    else if (inputValue === '-' && operation === 'insert') {
      input.value!.$el.setSelectionRange(0, 0)
      const index = initCursor()
      const selectionEnd = index + insertedValueStr.length + 1

      input.value!.$el.setSelectionRange(selectionEnd, selectionEnd)
    }
    else {
      selectionEnd = selectionEnd + (newLength - currentLength)
      input.value!.$el.setSelectionRange(selectionEnd, selectionEnd)
    }
  }

  input.value!.$el.setAttribute('aria-valuenow', value as string)

  if (clearIcon.value?.$el?.style) {
    clearIcon.value.$el.style.display = isEmpty(newValue)
      ? 'none'
      : 'block'
  }
}

function concatValues(val1: string, val2: string) {
  if (val1 && val2) {
    const decimalCharIndex = val2.search(_decimal)

    _decimal.lastIndex = 0

    if (suffixChar) {
      return decimalCharIndex !== -1
        ? val1.replace(suffixChar, '').split(_decimal)[0] + val2.replace(suffixChar, '').slice(decimalCharIndex) + suffixChar
        : val1
    }
    else {
      return decimalCharIndex !== -1
        ? val1.split(_decimal)[0] + val2.slice(decimalCharIndex)
        : val1
    }
  }

  return val1
}

function getDecimalLength(value: string) {
  if (value) {
    const valueSplit = value.split(_decimal)

    if (valueSplit.length === 2) {
      return valueSplit[1].replace(_suffix, '').trim().replace(/\s/g, '').replace(_currency, '').length
    }
  }

  return 0
}

function updateModel(event: Event, value: string | number | null) {
  writeValue(value, event)
}

function onInputFocus(event: FocusEvent) {
  focused.value = true

  if (!props.disabled && !props.readonly && input.value!.$el.value !== getSelection() && props.highlightOnFocus) {
    (event.target as HTMLInputElement).select()
  }

  emit('focus', event)
}

function onInputBlur(event: FocusEvent) {
  focused.value = false

  const input = event.target as HTMLInputElement
  const newValue = validateValue(parseValue(input.value))

  emit('blur', { originalEvent: event, value: input.value })
  base.formField.value.onBlur?.(event)

  input.value = formatValue(newValue)
  input.setAttribute('aria-valuenow', newValue as string)
  updateModel(event, newValue)

  if (!props.disabled && !props.readonly && props.highlightOnFocus) {
    clearSelection()
  }
}

function clearTimer() {
  if (timer) {
    clearTimeout(timer)
  }
}

function maxBoundry() {
  return d_value.value >= props.max
}

function minBoundry() {
  return d_value.value <= props.min
}
</script>

<template>
  <span :class="base.cx('root')" v-bind="base.ptmi('root')" :data-p="dataP">
    <InputText
      :id="inputId"
      ref="input"
      :name="base.$formName.value"
      role="spinbutton"
      :class="[base.cx('pcInputText'), inputClass]"
      :style="inputStyle"
      :default-value="formattedValue"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="d_value"
      :inputmode="mode === 'decimal' && !minFractionDigits ? 'numeric' : 'decimal'"
      :disabled="disabled"
      :readonly="readonly"
      :placeholder="placeholder"
      :aria-labelledby="ariaLabelledby"
      :aria-label="ariaLabel"
      :required="required"
      :size="size"
      :invalid="invalid"
      :variant="variant"
      :pt="base.ptm('pcInputText')"
      :unstyled="unstyled"
      :data-p="dataP"
      @input="onUserInput"
      @keydown="onInputKeyDown"
      @keypress="onInputKeyPress"
      @paste="onPaste"
      @click="onInputClick"
      @focus="onInputFocus"
      @blur="onInputBlur"
    />
    <slot v-if="showClear && buttonLayout !== 'vertical'" name="clearicon" :class="base.cx('clearIcon')" :clearCallback="onClearClick">
      <TimesIcon ref="clearIcon" :class="[base.cx('clearIcon')]" v-bind="base.ptm('clearIcon')" @click="onClearClick" />
    </slot>
    <span v-if="showButtons && buttonLayout === 'stacked'" :class="base.cx('buttonGroup')" v-bind="base.ptm('buttonGroup')" :data-p="dataP">
      <slot name="incrementbutton" :listeners="upButtonListeners">
        <button :class="[base.cx('incrementButton'), incrementButtonClass]" :disabled="disabled" :tabindex="-1" aria-hidden="true" type="button" v-bind="base.ptm('incrementButton')" :data-p="dataP" v-on="upButtonListeners">
          <slot :name="$slots.incrementicon ? 'incrementicon' : 'incrementbuttonicon'">
            <component :is="incrementIcon || incrementButtonIcon ? 'span' : AngleUpIcon" :class="[incrementIcon, incrementButtonIcon]" v-bind="base.ptm('incrementIcon')" data-pc-section="incrementicon" />
          </slot>
        </button>
      </slot>
      <slot name="decrementbutton" :listeners="downButtonListeners">
        <button :class="[base.cx('decrementButton'), decrementButtonClass]" :disabled="disabled" :tabindex="-1" aria-hidden="true" type="button" v-bind="base.ptm('decrementButton')" :data-p="dataP" v-on="downButtonListeners">
          <slot :name="$slots.decrementicon ? 'decrementicon' : 'decrementbuttonicon'">
            <component :is="decrementIcon || decrementButtonIcon ? 'span' : AngleDownIcon" :class="[decrementIcon, decrementButtonIcon]" v-bind="base.ptm('decrementIcon')" data-pc-section="decrementicon" />
          </slot>
        </button>
      </slot>
    </span>
    <slot name="incrementbutton" :listeners="upButtonListeners">
      <button
        v-if="showButtons && buttonLayout !== 'stacked'"
        :class="[base.cx('incrementButton'), incrementButtonClass]"
        :disabled="disabled"
        :tabindex="-1"
        aria-hidden="true"
        type="button"
        v-bind="base.ptm('incrementButton')"
        :data-p="dataP"
        v-on="upButtonListeners"
      >
        <slot :name="$slots.incrementicon ? 'incrementicon' : 'incrementbuttonicon'">
          <component :is="incrementIcon || incrementButtonIcon ? 'span' : AngleUpIcon" :class="[incrementIcon, incrementButtonIcon]" v-bind="base.ptm('incrementIcon')" data-pc-section="incrementicon" />
        </slot>
      </button>
    </slot>
    <slot name="decrementbutton" :listeners="downButtonListeners">
      <button
        v-if="showButtons && buttonLayout !== 'stacked'"
        :class="[base.cx('decrementButton'), decrementButtonClass]"
        :disabled="disabled"
        :tabindex="-1"
        aria-hidden="true"
        type="button"
        v-bind="base.ptm('decrementButton')"
        :data-p="dataP"
        v-on="downButtonListeners"
      >
        <slot :name="$slots.decrementicon ? 'decrementicon' : 'decrementbuttonicon'">
          <component :is="decrementIcon || decrementButtonIcon ? 'span' : AngleDownIcon" :class="[decrementIcon, decrementButtonIcon]" v-bind="base.ptm('decrementIcon')" data-pc-section="decrementicon" />
        </slot>
      </button>
    </slot>
    <!-- TODO: decrementButton* and incrementButton* are deprecated since v4.0 -->
  </span>
</template>
