<script setup lang="ts">
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps } from '@diatonicvue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@diatonicvue/core/usebaseinput'
import { cn } from 'diatonicuix/utils'
import TextareaStyle from 'diatonicvue/textarea/style'
import { computed, mergeProps, onBeforeUnmount, onMounted, onUpdated, provide, ref } from 'vue'

defineOptions({
  name: 'Textarea',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
  autoResize: {
    type: Boolean,
  },
})

// Style callbacks read $filled/$invalid/$variant/$fluid through the facade;
// the exposed object is filled after the call (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseInput(props, {
  style: TextareaStyle,
  exposed: styleExposed,
})

Object.assign(styleExposed, {
  $filled: base.$filled,
  $invalid: base.$invalid,
  $variant: base.$variant,
  $fluid: base.$fluid,
})

// Provide $pcTextarea and $parentInstance (mirroring BaseTextarea's provide topology)
provide('$pcTextarea', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { d_value, writeValue } = base

// Mirrors the original's `observer: null` custom option: a per-instance
// mutable slot (the original's custom option is not declarable in script setup).
let observer: ResizeObserver | null = null

// `this.$el` in the original — the root textarea element.
const textareaEl = ref<HTMLTextAreaElement | null>(null)

const attrs = computed(() => {
  return mergeProps(
    base.ptmi('root', {
      context: {
        filled: base.$filled.value,
        disabled: props.disabled,
      },
    }),
    base.formField.value,
  )
})

const dataP = computed(() => {
  return cn({
    invalid: base.$invalid.value,
    fluid: base.$fluid.value,
    filled: base.$variant.value === 'filled',
    [props.size]: props.size,
  })
})

function resize() {
  const el = textareaEl.value

  // Original: `if (!this.$el.offsetParent) return` — the null guard is
  // unreachable post-mount (resize only runs from mounted/updated/input).
  if (!el || !el.offsetParent)
    return

  const currentHeight = el.style.height
  const currentHeightValue = parseInt(currentHeight) || 0
  const initialScrollHeight = el.scrollHeight

  const needsExpanding = !currentHeightValue || initialScrollHeight > currentHeightValue
  const needsShrinking = currentHeightValue && initialScrollHeight < currentHeightValue

  if (needsShrinking) {
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }
  else if (needsExpanding) {
    el.style.height = `${initialScrollHeight}px`
  }
}

function onInput(event: Event) {
  if (props.autoResize) {
    resize()
  }

  writeValue((event.target as HTMLInputElement).value, event)
}

onMounted(() => {
  if (props.autoResize) {
    observer = new ResizeObserver(() => {
      // Firefox has issues without the requestAnimationFrame - ResizeObserver loop completed with undelivered notifications.
      requestAnimationFrame(() => {
        resize()
      })
    })
    observer.observe(textareaEl.value!)
  }
})

onUpdated(() => {
  if (props.autoResize) {
    resize()
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
})
</script>

<template>
  <textarea
    ref="textareaEl" :class="base.cx('root')" :value="d_value" :name="name" :disabled="disabled" :aria-invalid="invalid || undefined" :data-p="dataP" v-bind="attrs"
    @input="onInput"
  />
</template>
