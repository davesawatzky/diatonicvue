<script setup lang="ts">
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps } from '@diatonicvue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@diatonicvue/core/usebaseinput'
import { getUserAgent } from 'diatonicuix/utils/dom'
import InputMaskStyle from 'diatonicvue/inputmask/style'
import InputText from 'diatonicvue/inputtext'
import { computed, mergeProps, onMounted, onUpdated, provide, ref, watch } from 'vue'

// Legacy IE DOM surface probed by caret(): `document.selection` (absent from
// lib.dom's Document) and the TextRange objects handed back by
// `selection.createRange()` / `$el.createTextRange()` (also absent from
// lib.dom). Members mirror exactly what caret() reads; the feature-detecting
// original relied on them.
interface LegacyDocument {
  selection?: {
    createRange?: () => LegacyTextRange
  }
}

interface LegacyTextRange {
  collapse: (toStart: boolean) => void
  moveEnd: (unit: string, count: number) => number
  moveStart: (unit: string, count: number) => number
  select: () => void
  duplicate: () => LegacyTextRange
  text: string
}

// caret() truthiness-probes two members at runtime: `setSelectionRange`
// (lib.dom declares it required, but ancient engines lack it) and
// `createTextRange` (IE-only). They are typed optional here so the probes
// stay legal; the Omit keeps every other native input member caret() and
// the rest of the component touch (value, blur, dispatchEvent,
// offsetParent, selectionStart/End, ...).
type MaskInputEl = Omit<HTMLInputElement, 'setSelectionRange'> & {
  setSelectionRange?: (start: number, end: number) => void
  createTextRange?: () => LegacyTextRange
}

defineOptions({
  name: 'InputMask',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
  slotChar: {
    type: String,
    default: '_',
  },
  id: {
    type: String,
    default: null,
  },
  class: {
    type: [String, Object],
    default: null,
  },
  mask: {
    type: String,
    default: null,
  },
  placeholder: {
    type: String,
    default: null,
  },
  autoClear: {
    type: Boolean,
    default: true,
  },
  unmask: {
    type: Boolean,
    default: false,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'focus',
  'blur',
  'keydown',
  'complete',
  'keypress',
  'paste',
])

// Style callbacks read $filled through the facade; the exposed object is
// filled after the call (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseInput(props, {
  style: InputMaskStyle,
  exposed: styleExposed,
})

Object.assign(styleExposed, {
  $filled: base.$filled,
})

// Provide $pcInputMask and $parentInstance (mirroring BaseInputMask's provide topology)
provide('$pcInputMask', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { d_value, writeValue, $fluid } = base

// The component root element (InputText renders a native <input>) — the
// Options API `this.$el` channel.
const inputRef = ref<{ $el: MaskInputEl } | null>(null)

// Reactive state (originally `data()`)
const currentVal = ref('')

// Non-reactive internals (originally undeclared Options API instance
// properties — per-instance closure state here).
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- write-only in the original (vestigial)
let focus = false
let focusText: string | undefined
let oldVal: string | undefined
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- write-only in the original (vestigial; never cleared)
let caretTimeoutId: ReturnType<typeof setTimeout> | undefined
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- write-only in the original (vestigial)
let isValueChecked: boolean | undefined
let androidChrome = false
let tests: (RegExp | null)[] = []
let partialPosition = 0
let len = 0
let firstNonMaskPos: number | null = null
let lastRequiredNonMaskPos: number | undefined
let defs: Record<string, string> = {
  '9': '[0-9]',
  'a': '[A-Za-z]',
  '*': '[A-Za-z0-9]',
}
let buffer: string[] = []
let defaultBuffer: string | undefined

// Computeds (dependency order: ptmParams before rootPTOptions)
const ptmParams = computed(() => {
  return {
    context: {
      filled: base.$filled.value,
    },
  }
})

const rootPTOptions = computed(() => {
  return {
    root: mergeProps(base.ptm('pcInputText', ptmParams.value).root, base.ptmi('root', ptmParams.value)),
  }
})

const inputClass = computed(() => {
  return [
    base.cx('root'),
    props.class,
  ]
})

// Watchers (mirroring the Options API `watch` option)
watch(() => props.mask, (newMask, oldMask) => {
  if (oldMask !== newMask) {
    initMask()
  }
})

watch(() => props.disabled, (newValue, oldValue) => {
  if (newValue !== oldValue) {
    updateValue()
  }
})

onMounted(() => {
  initMask()
})

onUpdated(() => {
  if (isValueUpdated()) {
    updateValue()
  }
})

// Bound to both `@input` (InputEvent) and `@compositionend`
// (CompositionEvent, which has no `isComposing` member — the probe reads
// `undefined` there, exactly as before typing).
function onInput(event: InputEvent | CompositionEvent) {
  // Check if the event is part of a text composition process (e.g., for Asian languages).
  // If event.isComposing is true, it means the user is still composing text and the input is not finalized.
  if (!(event as InputEvent).isComposing) {
    if (androidChrome)
      handleAndroidInput(event)
    else handleInputChange(event)

    updateModelValue((event.target as HTMLInputElement).value)
  }
}

function onFocus(event: FocusEvent) {
  if (props.readonly) {
    return
  }

  focus = true
  focusText = inputRef.value!.$el.value

  if (!inputRef.value!.$el.value || inputRef.value!.$el.value === defaultBuffer) {
    requestAnimationFrame(() => {
      if (inputRef.value?.$el === document.activeElement) {
        caret(0, 0)
      }
    })
  }
  else {
    const pos = checkVal()

    caretTimeoutId = setTimeout(() => {
      if (inputRef.value?.$el !== document.activeElement) {
        return
      }

      writeBuffer()

      if (pos === props.mask!.replace('?', '').length) {
        caret(0, pos)
      }
      else {
        caret(pos)
      }
    }, 10)
  }

  emit('focus', event)
}

function onBlur(event: FocusEvent) {
  focus = false
  checkVal()
  updateModelValue((event.target as HTMLInputElement).value)

  if (inputRef.value!.$el.value !== focusText) {
    const e = document.createEvent('HTMLEvents')

    e.initEvent('change', true, false)
    inputRef.value!.$el.dispatchEvent(e)
  }

  emit('blur', event)
  base.formField.value.onBlur?.(event)
}

function onKeyDown(event: KeyboardEvent) {
  if (props.readonly) {
    return
  }

  const k = event.code
  let pos: { begin: number, end: number }
  let begin: number
  let end: number
  const iPhone = /iphone/i.test(getUserAgent())

  oldVal = inputRef.value!.$el.value

  // backspace, delete, and escape get special treatment
  if (k === 'Backspace' || k === 'Delete' || (iPhone && k === 'Escape')) {
    pos = caret()!
    begin = pos.begin
    end = pos.end

    if (end - begin === 0) {
      begin = k !== 'Delete'
        ? seekPrev(begin)
        : (end = seekNext(begin - 1))
      end = k === 'Delete'
        ? seekNext(end)
        : end
    }

    clearBuffer(begin, end)
    shiftL(begin, end - 1)
    updateModelValue((event.target as HTMLInputElement).value)

    event.preventDefault()
  }
  else if (k === 'Enter') {
    // enter
    inputRef.value!.$el.blur()
    updateModelValue((event.target as HTMLInputElement).value)
  }
  else if (k === 'Escape') {
    // escape
    inputRef.value!.$el.value = focusText!
    caret(0, checkVal())
    updateModelValue((event.target as HTMLInputElement).value)
    event.preventDefault()
  }

  emit('keydown', event)
}

function onKeyPress(event: KeyboardEvent) {
  if (props.readonly) {
    return
  }

  const k = event.code
  const pos = caret()!
  let p: number
  let c: string
  let next: number
  let completed: boolean | undefined

  if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || event.key === 'CapsLock' || event.key === 'Escape' || event.key === 'Tab') {
    // Ignore
    return
  }
  else if (k && k !== 'Enter') {
    if (pos.end - pos.begin !== 0) {
      clearBuffer(pos.begin, pos.end)
      shiftL(pos.begin, pos.end - 1)
    }

    p = seekNext(pos.begin - 1)

    if (p < len) {
      c = event.key

      if (tests[p]!.test(c)) {
        shiftR(p)

        buffer[p] = c
        writeBuffer()
        next = seekNext(p)

        if (/android/i.test(getUserAgent())) {
          // Path for CSP Violation on FireFox OS 1.1
          const proxy = () => {
            caret(next)
          }

          setTimeout(proxy, 0)
        }
        else {
          caret(next)
        }

        if (pos.begin <= lastRequiredNonMaskPos!) {
          completed = isCompleted()
        }
      }
    }

    event.preventDefault()
  }

  updateModelValue((event.target as HTMLInputElement).value)

  if (completed) {
    emit('complete', event)
  }

  emit('keypress', event)
}

function onPaste(event: ClipboardEvent) {
  handleInputChange(event)

  emit('paste', event)
}

function caret(first?: number | null, last?: number | null): { begin: number, end: number } | undefined {
  let range: LegacyTextRange | undefined
  let begin: number | undefined
  let end: number | undefined

  if (!inputRef.value!.$el.offsetParent || inputRef.value!.$el !== document.activeElement) {
    return
  }

  if (typeof first === 'number') {
    begin = first
    end = typeof last === 'number'
      ? last
      : begin

    if (inputRef.value!.$el.setSelectionRange) {
      inputRef.value!.$el.setSelectionRange(begin, end)
    }
    else if (inputRef.value!.$el.createTextRange) {
      range = inputRef.value!.$el.createTextRange()
      range.collapse(true)
      range.moveEnd('character', end)
      range.moveStart('character', begin)
      range.select()
    }
  }
  else {
    if (inputRef.value!.$el.setSelectionRange) {
      begin = inputRef.value!.$el.selectionStart!
      end = inputRef.value!.$el.selectionEnd!
    }
    else if ((document as LegacyDocument).selection && (document as LegacyDocument).selection!.createRange) {
      range = (document as LegacyDocument).selection!.createRange!()
      begin = 0 - range.duplicate().moveStart('character', -100000)
      end = begin + range.text.length
    }

    return { begin: begin!, end: end! }
  }
}

function isCompleted() {
  for (let i = firstNonMaskPos!; i <= lastRequiredNonMaskPos!; i++) {
    if (tests[i] && buffer[i] === getPlaceholder(i)) {
      return false
    }
  }

  return true
}

function getPlaceholder(i: number) {
  if (i < props.slotChar.length) {
    return props.slotChar.charAt(i)
  }

  return props.slotChar.charAt(0)
}

function seekNext(pos: number) {
  while (++pos < len && !tests[pos]);

  return pos
}

function seekPrev(pos: number) {
  while (--pos >= 0 && !tests[pos]);

  return pos
}

function shiftL(begin: number, end: number) {
  let i: number
  let j: number

  if (begin < 0) {
    return
  }

  for (i = begin, j = seekNext(end); i < len; i++) {
    if (tests[i]) {
      if (j < len && tests[i]!.test(buffer[j])) {
        buffer[i] = buffer[j]
        buffer[j] = getPlaceholder(j)
      }
      else {
        break
      }

      j = seekNext(j)
    }
  }

  writeBuffer()
  caret(Math.max(firstNonMaskPos!, begin))
}

function shiftR(pos: number) {
  let i: number
  let c: string
  let j: number
  let t: string

  for (i = pos, c = getPlaceholder(pos); i < len; i++) {
    if (tests[i]) {
      j = seekNext(i)
      t = buffer[i]
      buffer[i] = c

      if (j < len && tests[j]!.test(t)) {
        c = t
      }
      else {
        break
      }
    }
  }
}

function handleAndroidInput(event: Event) {
  const curVal = inputRef.value!.$el.value
  const pos = caret()!

  if (oldVal && oldVal.length && oldVal.length > curVal.length) {
    // a deletion or backspace happened
    checkVal(true)
    while (pos.begin > 0 && !tests[pos.begin - 1]) pos.begin--

    if (pos.begin === 0) {
      while (pos.begin < firstNonMaskPos! && !tests[pos.begin]) pos.begin++
    }

    caret(pos.begin, pos.begin)
  }
  else {
    checkVal(true)
    while (pos.begin < len && !tests[pos.begin]) pos.begin++

    caret(pos.begin, pos.begin)
  }

  if (isCompleted()) {
    emit('complete', event)
  }
}

function clearBuffer(start: number, end: number) {
  let i: number

  for (i = start; i < end && i < len; i++) {
    if (tests[i]) {
      buffer[i] = getPlaceholder(i)
    }
  }
}

function writeBuffer() {
  inputRef.value!.$el.value = buffer.join('')
}

function checkVal(allow?: boolean) {
  isValueChecked = true
  // try to place characters where they belong
  const test = inputRef.value!.$el.value
  let lastMatch = -1
  let i: number
  let c: string
  let pos: number

  for (i = 0, pos = 0; i < len; i++) {
    if (tests[i]) {
      buffer[i] = getPlaceholder(i)

      while (pos++ < test.length) {
        c = test.charAt(pos - 1)

        if (tests[i]!.test(c)) {
          buffer[i] = c
          lastMatch = i
          break
        }
      }

      if (pos > test.length) {
        clearBuffer(i + 1, len)
        break
      }
    }
    else {
      if (buffer[i] === test.charAt(pos)) {
        pos++
      }

      if (i < partialPosition) {
        lastMatch = i
      }
    }
  }

  if (allow) {
    writeBuffer()
  }
  else if (lastMatch + 1 < partialPosition) {
    if (props.autoClear || buffer.join('') === defaultBuffer) {
      // Invalid value. Remove it and replace it with the
      // mask, which is the default behavior.
      if (inputRef.value!.$el.value)
        inputRef.value!.$el.value = ''
      clearBuffer(0, len)
    }
    else {
      // Invalid value, but we opt to show the value to the
      // user and allow them to correct their mistake.
      writeBuffer()
    }
  }
  else {
    writeBuffer()
    inputRef.value!.$el.value = inputRef.value!.$el.value.substring(0, lastMatch + 1)
  }

  return partialPosition ? i : firstNonMaskPos
}

function handleInputChange(event: Event) {
  const isPasteEvent = event.type === 'paste'

  if (props.readonly || isPasteEvent) {
    return
  }

  const pos = checkVal(true)

  caret(pos)
  updateModelValue((event.target as HTMLInputElement).value)

  if (isCompleted()) {
    emit('complete', event)
  }
}

function getUnmaskedValue() {
  const unmaskedBuffer = []

  for (let i = 0; i < buffer.length; i++) {
    const c = buffer[i]

    if (tests[i] && c !== getPlaceholder(i)) {
      unmaskedBuffer.push(c)
    }
  }

  return unmaskedBuffer.join('')
}

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- public method in the Options API original (kept for API parity)
function unmaskValue(value: string) {
  const unmaskedBuffer = []
  const thisbuffer = value.split('')

  for (let i = 0; i < thisbuffer.length; i++) {
    const c = thisbuffer[i]

    if (tests[i] && c !== getPlaceholder(i)) {
      unmaskedBuffer.push(c)
    }
  }

  return unmaskedBuffer.join('')
}

function updateModelValue(value: string) {
  if (currentVal.value === value)
    return
  const val = props.unmask
    ? getUnmaskedValue()
    : value

  currentVal.value = value

  writeValue(defaultBuffer !== val
    ? val
    : '')
}

function updateValue(updateModel = true) {
  if (inputRef.value?.$el) {
    if (d_value.value == null) {
      inputRef.value.$el.value = ''
      updateModel && updateModelValue('')
    }
    else {
      inputRef.value.$el.value = d_value.value
      checkVal()

      setTimeout(() => {
        if (inputRef.value?.$el) {
          writeBuffer()
          checkVal()

          if (updateModel)
            updateModelValue(inputRef.value.$el.value)
        }
      }, 10)
    }

    focusText = inputRef.value.$el.value
  }
}

function initMask() {
  tests = []
  partialPosition = props.mask ? props.mask.length : 0
  len = props.mask ? props.mask.length : 0
  firstNonMaskPos = null
  defs = {
    '9': '[0-9]',
    'a': '[A-Za-z]',
    '*': '[A-Za-z0-9]',
  }

  const ua = getUserAgent()

  androidChrome = /chrome/i.test(ua) && /android/i.test(ua)

  const maskTokens = props.mask
    ? props.mask.split('')
    : ''

  for (let i = 0; i < maskTokens.length; i++) {
    const c = maskTokens[i]

    if (c === '?') {
      len--
      partialPosition = i
    }
    else if (defs[c]) {
      tests.push(new RegExp(defs[c]))

      if (firstNonMaskPos === null) {
        firstNonMaskPos = tests.length - 1
      }

      if (i < partialPosition) {
        lastRequiredNonMaskPos = tests.length - 1
      }
    }
    else {
      tests.push(null)
    }
  }

  buffer = []

  for (let i = 0; i < maskTokens.length; i++) {
    const c = maskTokens[i]

    if (c !== '?') {
      if (defs[c])
        buffer.push(getPlaceholder(i))
      else buffer.push(c)
    }
  }

  defaultBuffer = buffer.join('')
  updateValue(false)
}

function isValueUpdated() {
  return props.unmask
    ? d_value.value !== getUnmaskedValue()
    : defaultBuffer !== inputRef.value!.$el.value && inputRef.value!.$el.value !== d_value.value
}
</script>

<template>
  <InputText
    :id="id"
    ref="inputRef"
    :value="currentVal"
    :class="inputClass"
    :readonly="readonly"
    :disabled="disabled"
    :invalid="invalid"
    :size="size"
    :name="name"
    :variant="variant"
    :placeholder="placeholder"
    :fluid="$fluid"
    :unstyled="unstyled"
    :pt="rootPTOptions"
    @input="onInput"
    @compositionend="onInput"
    @focus="onFocus"
    @blur="onBlur"
    @keydown="onKeyDown"
    @keypress="onKeyPress"
    @paste="onPaste"
  />
</template>
