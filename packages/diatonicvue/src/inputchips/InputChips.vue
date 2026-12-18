<script setup lang="ts">
import type { PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import Chip from 'diatonicvue/chip'
import InputChipsStyle from 'diatonicvue/inputchips/style'
import { computed, onMounted, provide, reactive, ref } from 'vue'

defineOptions({
  name: 'InputChips',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  modelValue: {
    type: Array as PropType<unknown[]>,
    default: null,
  },
  max: {
    type: Number,
    default: null,
  },
  separator: {
    type: [String, Object],
    default: null,
  },
  addOnBlur: {
    type: Boolean,
    default: null,
  },
  allowDuplicate: {
    type: Boolean,
    default: true,
  },
  placeholder: {
    type: String,
    default: null,
  },
  variant: {
    type: String,
    default: null,
  },
  invalid: {
    type: Boolean,
    default: false,
  },
  disabled: {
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
  inputProps: {
    type: null,
    default: null,
  },
  removeTokenIcon: {
    type: String,
    default: undefined,
  },
  chipIcon: {
    type: String,
    default: undefined,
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
  'add',
  'remove',
  'focus',
  'blur',
])

// Mirrors the original's `data()` state.
const inputValue = ref<string | null>(null)
const focused = ref(false)
const focusedIndex = ref<number | null>(null)

// InputChipsStyle.chipItem reads `state.focusedIndex` (the original's `$data`);
// reactive() unwraps the nested ref on read so the style callback stays tracked.
const state = reactive({ focusedIndex })

// Template refs (the original's `$refs.input` / `$refs.container`).
const input = ref<HTMLInputElement | null>(null)
const container = ref<HTMLElement | null>(null)

// Style callbacks read focused/inputValue through the facade; the exposed
// object is filled AFTER the call (lazy trap reads). The `input` callback's
// `$diatonicvue.config` read is bridged by the facade's `instance.proxy` fallback.
const styleExposed: Record<string, unknown> = {}

const base = useBaseComponent(props, {
  style: InputChipsStyle,
  exposed: styleExposed,
  state,
})

Object.assign(styleExposed, {
  focused,
  inputValue,
})

// Provide $pcInputChips and $parentInstance (mirroring BaseInputChips' provide topology)
provide('$pcInputChips', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { $id } = base

const maxedOut = computed(() => props.max && props.modelValue && props.max === props.modelValue.length)
const focusedOptionId = computed(() => {
  return focusedIndex.value !== null
    ? `${$id.value}_inputchips_item_${focusedIndex.value}`
    : null
})

onMounted(() => {
  console.warn('Deprecated since v4. Use AutoComplete component instead with its typeahead property.')
})

function onWrapperClick() {
  input.value!.focus()
}

function onInput(event: InputEvent) {
  inputValue.value = (event.target as HTMLInputElement).value
  focusedIndex.value = null
}

function onFocus(event: Event) {
  focused.value = true
  focusedIndex.value = null
  emit('focus', event)
}

function onBlur(event: Event) {
  focused.value = false
  focusedIndex.value = null

  if (props.addOnBlur) {
    addItem(event, (event.target as HTMLInputElement).value, false)
  }

  emit('blur', event)
}

function onKeyDown(event: KeyboardEvent) {
  const inputValue = (event.target as HTMLInputElement).value

  switch (event.code) {
    case 'Backspace':
      if (inputValue.length === 0 && props.modelValue && props.modelValue.length > 0) {
        if (focusedIndex.value !== null) {
          removeItem(event, focusedIndex.value)
        }
        else {
          removeItem(event, props.modelValue.length - 1)
        }
      }

      break

    case 'Enter':
    case 'NumpadEnter':
      if (inputValue && inputValue.trim().length && !maxedOut.value) {
        addItem(event, inputValue, true)
      }

      break

    case 'ArrowLeft':
      if (inputValue.length === 0 && props.modelValue && props.modelValue.length > 0) {
        container.value!.focus()
      }

      break

    case 'ArrowRight':
      event.stopPropagation()
      break

    default:
      if (props.separator) {
        if (props.separator === event.key || event.key.match(props.separator as string)) {
          addItem(event, inputValue, true)
        }
      }

      break
  }
}

function onPaste(event: ClipboardEvent) {
  if (props.separator) {
    const separator = props.separator.replace('\\n', '\n').replace('\\r', '\r').replace('\\t', '\t')
    const pastedData = (event.clipboardData || (window as unknown as { clipboardData: DataTransfer }).clipboardData).getData('Text')

    if (pastedData) {
      let value = props.modelValue || []
      let pastedValues = pastedData.split(separator)

      pastedValues = pastedValues.filter((val: string) => props.allowDuplicate || !value.includes(val))
      value = [
        ...value,
        ...pastedValues,
      ]
      updateModel(event, value, true)
    }
  }
}

function onContainerFocus() {
  focused.value = true
}

function onContainerBlur() {
  focusedIndex.value = -1
  focused.value = false
}

function onContainerKeyDown(event: KeyboardEvent) {
  switch (event.code) {
    case 'ArrowLeft':
      onArrowLeftKeyOn()
      break

    case 'ArrowRight':
      onArrowRightKeyOn()
      break

    case 'Backspace':
      onBackspaceKeyOn(event)
      break

    default:
      break
  }
}

function onArrowLeftKeyOn() {
  if (inputValue.value!.length === 0 && props.modelValue && props.modelValue.length > 0) {
    focusedIndex.value = focusedIndex.value === null
      ? props.modelValue.length - 1
      : focusedIndex.value - 1
    if (focusedIndex.value < 0)
      focusedIndex.value = 0
  }
}

function onArrowRightKeyOn() {
  if (inputValue.value!.length === 0 && props.modelValue && props.modelValue.length > 0) {
    if (focusedIndex.value === props.modelValue.length - 1) {
      focusedIndex.value = null
      input.value!.focus()
    }
    else {
      focusedIndex.value!++
    }
  }
}

function onBackspaceKeyOn(event: KeyboardEvent) {
  if (focusedIndex.value !== null) {
    removeItem(event, focusedIndex.value)
  }
}

function updateModel(event: Event, value: unknown[], preventDefault: boolean) {
  emit('update:modelValue', value)
  emit('add', {
    originalEvent: event,
    value,
  })
  input.value!.value = ''
  inputValue.value = ''

  setTimeout(() => {
    maxedOut.value && (focused.value = false)
  }, 0)

  if (preventDefault) {
    event.preventDefault()
  }
}

function addItem(event: Event, item: string, preventDefault: boolean) {
  if (item && item.trim().length) {
    const value = props.modelValue
      ? [...props.modelValue]
      : []

    if (props.allowDuplicate || !value.includes(item)) {
      value.push(item)
      updateModel(event, value, preventDefault)
    }
  }
}

function removeItem(event: Event, index: number) {
  if (props.disabled) {
    return
  }

  const values = [...props.modelValue]
  const removedItem = values.splice(index, 1)

  focusedIndex.value = null
  input.value!.focus()
  emit('update:modelValue', values)
  emit('remove', {
    originalEvent: event,
    value: removedItem,
  })
}
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <ul
      ref="container"
      :class="base.cx('input')"
      tabindex="-1"
      role="listbox"
      aria-orientation="horizontal"
      :aria-labelledby="ariaLabelledby"
      :aria-label="ariaLabel"
      :aria-activedescendant="focused ? focusedOptionId : undefined"
      v-bind="base.ptm('input')"
      @click="onWrapperClick()"
      @focus="onContainerFocus"
      @blur="onContainerBlur"
      @keydown="onContainerKeyDown"
    >
      <li
        v-for="(val, i) of modelValue"
        :id="`${$id}_inputchips_item_${i}`"
        :key="`${i}_${val}`"
        role="option"
        :class="base.cx('chipItem', { index: i })"
        :aria-label="val as string"
        :aria-selected="true"
        :aria-setsize="modelValue.length"
        :aria-posinset="i + 1"
        v-bind="base.ptm('chipItem')"
        :data-p-focused="focusedIndex === i"
      >
        <slot name="chip" :class="base.cx('pcChip')" :index="i" :value="val" :removeCallback="(event: Event) => removeItem(event, i)">
          <!-- TODO: removetokenicon and removeTokenIcon  deprecated since v4.0. Use chipicon slot and chipIcon prop -->
          <Chip :class="base.cx('pcChip')" :label="val as string" :remove-icon="chipIcon || removeTokenIcon" removable :unstyled="unstyled" :pt="base.ptm('pcChip')" @remove="removeItem($event, i)">
            <template #removeicon>
              <slot :name="$slots.chipicon ? 'chipicon' : 'removetokenicon'" :class="base.cx('chipIcon')" :index="i" :removeCallback="(event: Event) => removeItem(event, i)" />
            </template>
          </Chip>
        </slot>
      </li>
      <li :class="base.cx('inputItem')" role="option" v-bind="base.ptm('inputItem')">
        <input
          :id="inputId"
          ref="input"
          type="text"
          :class="inputClass"
          :style="inputStyle"
          :disabled="disabled || maxedOut"
          :placeholder="placeholder"
          :aria-invalid="invalid || undefined"
          v-bind="{ ...inputProps, ...base.ptm('inputItemField') }"
          @focus="onFocus($event)"
          @blur="onBlur($event)"
          @input="onInput"
          @keydown="onKeyDown($event)"
          @paste="onPaste($event)"
        >
      </li>
    </ul>
  </div>
</template>
