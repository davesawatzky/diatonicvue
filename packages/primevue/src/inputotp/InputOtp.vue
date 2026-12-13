<script setup lang="ts">
import { isTouchDevice } from '@primeuix/utils/dom'
import { baseComponentProps } from '@primevue/core/usebase'
import { baseEditableHolderProps } from '@primevue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@primevue/core/usebaseinput'
import InputOtpStyle from 'primevue/inputotp/style'
import OtpInputText from 'primevue/inputtext'
import { computed, provide, reactive, ref, watch } from 'vue'

defineOptions({
  name: 'InputOtp',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
  // BaseInputOtp.vue props (verbatim — <script setup> has no props inheritance)
  readonly: {
    type: Boolean,
    default: false,
  },
  tabindex: {
    type: Number,
    default: null,
  },
  length: {
    type: Number,
    default: 4,
  },
  mask: {
    type: Boolean,
    default: false,
  },
  integerOnly: {
    type: Boolean,
    default: false,
  },
})

// BaseEditableHolder declares ['update:modelValue', 'value-change']; the
// original merged them with InputOtp's own emits.
const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'change',
  'focus',
  'blur',
])

// Mirrors the original's `data()` state.
const tokens = ref<any[]>([])

// InputOtpStyle is static (no instance reads), so no `exposed` object is
// needed; `state` surfaces the data object as `$params.state` / `$data` for
// PT callbacks (`<script setup>` has no `$data`).
const base = useBaseInput(props, {
  style: InputOtpStyle,
  state: reactive({ tokens }),
})

// Provide $pcInputOtp and $parentInstance (mirroring BaseInputOtp's provide topology)
provide('$pcInputOtp', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { writeValue, $formName } = base

const inputMode = computed(() => (props.integerOnly ? 'numeric' : 'text'))
const inputType = computed(() => (props.mask ? 'password' : 'text'))

function getTemplateAttrs(index: number) {
  return {
    value: tokens.value[index],
  }
}

function getTemplateEvents(index: number) {
  return {
    input: (event: any) => onInput(event, index),
    keydown: (event: any) => onKeyDown(event),
    focus: (event: any) => onFocus(event),
    blur: (event: any) => onBlur(event),
    paste: (event: any) => onPaste(event),
  }
}

function onInput(event: any, index: number) {
  tokens.value[index] = event.target.value
  updateModel(event)

  if (event.inputType === 'deleteContentBackward') {
    moveToPrev(event)
  }
  else if (event.inputType === 'insertText' || event.inputType === 'deleteContentForward' || (isTouchDevice() && event instanceof CustomEvent)) {
    moveToNext(event)
  }
}

function updateModel(event: any) {
  const newValue = tokens.value.join('')

  writeValue(newValue, event)
  emit('change', {
    originalEvent: event,
    value: newValue,
  })
}

function moveToPrev(event: any) {
  const prevInput = findPrevInput(event.target)

  if (prevInput) {
    prevInput.focus()
    prevInput.select()
  }
}

function moveToNext(event: any) {
  const nextInput = findNextInput(event.target)

  if (nextInput) {
    nextInput.focus()
    nextInput.select()
  }
}

function findNextInput(element: any): any {
  const nextElement = element.nextElementSibling

  if (!nextElement)
    return

  return nextElement.nodeName === 'INPUT'
    ? nextElement
    : findNextInput(nextElement)
}

function findPrevInput(element: any): any {
  const prevElement = element.previousElementSibling

  if (!prevElement)
    return

  return prevElement.nodeName === 'INPUT'
    ? prevElement
    : findPrevInput(prevElement)
}

function onFocus(event: any) {
  event.target.select()
  emit('focus', event)
}

function onBlur(event: any) {
  emit('blur', event)
}

function onClick(event: any) {
  setTimeout(() => event.target.select(), 1)
}

function onKeyDown(event: any) {
  if (event.ctrlKey || event.metaKey) {
    return
  }

  switch (event.key) {
    case 'ArrowLeft':
      moveToPrev(event)
      event.preventDefault()

      break

    case 'ArrowUp':
    case 'ArrowDown':
      event.preventDefault()

      break

    case 'Backspace':
      if (event.target.value.length === 0) {
        moveToPrev(event)
        event.preventDefault()
      }

      break

    case 'ArrowRight':
      moveToNext(event)
      event.preventDefault()

      break

    case 'Enter':
    case 'Tab':
      break

    default: {
      const target = event.target
      const hasSelection = target.selectionStart !== target.selectionEnd
      const isAtMaxLength = tokens.value.join('').length >= props.length
      const isValidKey = props.integerOnly
        ? /^\d$/.test(event.key)
        : true

      if (!isValidKey || (isAtMaxLength && event.key !== 'Delete' && !hasSelection)) {
        event.preventDefault()
      }

      break
    }
  }
}

function onPaste(event: any) {
  if (props.readonly || props.disabled) {
    return
  }

  const paste = event.clipboardData.getData('text')

  if (paste.length) {
    const pastedCode = paste.substring(0, props.length)

    if (!props.integerOnly || !isNaN(pastedCode)) {
      tokens.value = pastedCode.split('')
      updateModel(event)
    }
  }

  event.preventDefault()
}

// Mirrors the original's `watch: { modelValue: { immediate: true } }`.
watch(() => props.modelValue, (newValue) => {
  tokens.value = newValue
    ? newValue.split('')
    : new Array(props.length)
}, { immediate: true })
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <template v-for="i in length" :key="i">
      <slot :events="getTemplateEvents(i - 1)" :attrs="getTemplateAttrs(i - 1)" :index="i">
        <OtpInputText
          :value="tokens[i - 1]"
          :type="inputType"
          :class="base.cx('pcInputText')"
          :name="$formName ? `${$formName}_${i - 1}` : undefined"
          :inputmode="inputMode"
          :variant="variant"
          :readonly="readonly"
          :disabled="disabled"
          :size="size"
          :invalid="invalid"
          :tabindex="tabindex"
          :unstyled="unstyled"
          :pt="base.ptm('pcInputText')"
          @input="onInput($event, i - 1)"
          @focus="onFocus($event)"
          @blur="onBlur($event)"
          @paste="onPaste($event)"
          @keydown="onKeyDown($event)"
          @click="onClick($event)"
        />
      </slot>
    </template>
  </div>
</template>
