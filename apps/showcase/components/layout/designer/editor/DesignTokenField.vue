<script setup lang="ts">
import type { AutoCompleteCompleteEvent, AutoCompleteOptionSelectEvent } from 'diatonicvue/autocomplete'
import type { DesignerAcToken } from '@/composables/useAppState'
import { $dt } from 'diatonicuix/themes'
import { uuid } from 'diatonicuix/utils'
import { computed, ref } from 'vue'
import { useAppState } from '@/composables/useAppState'
import { useDesignerService } from '@/composables/useDesignerService'

const props = defineProps({
  label: {
    type: String,
    default: undefined,
  },
  name: {
    type: String,
    default: undefined,
  },
  modelValue: {
    type: null,
    default: undefined,
  },
  componentKey: {
    type: null,
    default: null,
  },
  path: {
    type: String,
    default: undefined,
  },
  switchable: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const appState = useAppState()

const designerService = useDesignerService()

const id = ref('')
const items = ref<DesignerAcToken[]>([])

const isColorType = computed(() => {
  if (!props.name)
    return false
  const lowerName = props.name.toLowerCase()
  const colorShades = [
    '50',
    '100',
    '200',
    '300',
    '400',
    '500',
    '600',
    '700',
    '800',
    '900',
    '950',
  ]
  return lowerName.includes('color') || lowerName.includes('background') || colorShades.includes(props.name)
})
const previewColor = computed(() => {
  const tokenValue = typeof props.modelValue === 'object'
    ? props.modelValue.label
    : props.modelValue
  return tokenValue && tokenValue.trim().length && tokenValue.startsWith('{') && tokenValue.endsWith('}')
    ? $dt(tokenValue).variable
    : tokenValue
})
const inputId = computed(() => {
  return `${id.value}_input`
})
const invalid = computed(() => {
  return props.modelValue == null || props.modelValue.trim().length === 0 || props.modelValue.startsWith(props.componentKey)
})

function onOptionSelect(event: AutoCompleteOptionSelectEvent) {
  emit('update:modelValue', (event.value as DesignerAcToken).label)
  event.originalEvent.stopPropagation()
}
function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}
function search(event: AutoCompleteCompleteEvent) {
  const query = event.query
  if (query.startsWith('{')) {
    items.value = appState.designer.acTokens.filter(t => t.label.startsWith(query))
  }
  else {
    items.value = []
  }
}
function getPathFromColorScheme(colorScheme: string) {
  const lightPrefix = 'light.'
  const darkPrefix = 'dark.'
  if (colorScheme.startsWith(lightPrefix)) {
    return colorScheme.slice(lightPrefix.length)
  }
  else if (colorScheme.startsWith(darkPrefix)) {
    return colorScheme.slice(darkPrefix.length)
  }
  return colorScheme
}
function transfer(event: Event) {
  const tokens = appState.designer.theme.preset!.components[props.componentKey]
  const colorSchemePrefix = 'colorScheme.'
  if (props.path!.startsWith(colorSchemePrefix)) {
    const tokenPath = getPathFromColorScheme(props.path!.slice(colorSchemePrefix.length))
    set(tokens, tokenPath, props.modelValue)
    unset(tokens, `colorScheme.light.${tokenPath}`)
    unset(tokens, `colorScheme.dark.${tokenPath}`)
  }
  else {
    set(tokens, `colorScheme.light.${props.path}`, props.modelValue)
    set(tokens, `colorScheme.dark.${props.path}`, props.modelValue)
    unset(tokens, props.path)
  }
  removeEmptyProps(tokens)
  event.preventDefault()
}
function removeEmptyProps(obj: Record<string, unknown>) {
  if (typeof obj !== 'object' || obj === null) {
    return obj
  }
  for (const key in obj) {
    if (Object.hasOwn(obj, key)) {
      const value = obj[key]
      if (typeof value === 'object' && value !== null) {
        removeEmptyProps(value as Record<string, unknown>)
      }
      if (typeof value === 'object' && value !== null && Object.keys(value).length === 0) {
        delete obj[key]
      }
    }
  }
  return obj
}
function set(obj: Record<string, unknown>, path: string | string[] | undefined, value: unknown) {
  if (Object(obj) !== obj || path == null)
    return obj
  const pathArray = Array.isArray(path)
    ? path
    : path.toString().match(/[^.[\]]+/g) || []
  pathArray.reduce<Record<string, unknown>>((acc, key, i) => {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return acc
    }
    if (i === pathArray.length - 1) {
      acc[key] = value
      return acc
    }
    const next = acc[key]
    acc[key] = Object(next) === next
      ? next
      : {}
    return acc[key] as Record<string, unknown>
  }, obj)
  return obj
}
function unset(obj: Record<string, unknown>, path: string | string[] | undefined) {
  if (Object(obj) !== obj || path == null)
    return false
  const pathArray = Array.isArray(path)
    ? path
    : path.toString().match(/[^.[\]]+/g) || []
  if (pathArray.length === 0)
    return false
  if (pathArray.includes('__proto__') || pathArray.includes('constructor') || pathArray.includes('prototype')) {
    return false
  }
  let current: Record<string, unknown> = obj
  const length = pathArray.length
  for (let i = 0; i < length - 1; i++) {
    const key = pathArray[i]!
    const next = current[key]
    if (next == null || typeof next !== 'object') {
      return false
    }
    current = next as Record<string, unknown>
  }
  const lastKey = pathArray[length - 1]!
  if (!(lastKey in current)) {
    return false
  }
  delete current[lastKey]
  return true
}
function onBlur() {
  designerService.refreshACTokens()
}

id.value = uuid('dt_field_')
</script>

<template>
  <div class="group">
    <div class="flex justify-between justify-items-center">
      <label :for="inputId" class="text-xs text-zinc-700 dark:text-white/70 block capitalize text-ellipsis overflow-hidden w-full whitespace-nowrap mb-px" :title="label">{{ label }}</label>
      <button v-if="switchable" type="button" tabindex="-1" @click="transfer">
        <i class="di di-sort-alt text-xs! text-zinc-500 dark:text-white/50 hidden group-hover:block animate-fadein" title="Transfer between color scheme and common" />
      </button>
    </div>
    <div :id="id" class="relative">
      <AutoComplete
        :model-value="modelValue"
        :input-id="inputId"
        :suggestions="items"
        unstyled
        option-label="label"
        :show-empty-message="false"
        append-to="self"
        :disabled="$appState.designer.theme.origin !== 'web'"
        :pt="{
          pcInputText: {
            root: {
              maxlength: 100,
              class: [
                'border text-zinc-950 dark:text-white rounded-lg py-2 px-2 w-full text-xs',
                { 'pr-6': isColorType, 'border-red-500 dark:border-red-400 bg-red-50 dark:bg-red-500/30': invalid, 'border-surface-300 dark:border-surface-600': !invalid },
              ],
            },
          },
          overlay: 'border border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-950 shadow-2 rounded-md',
          listContainer: 'max-h-40 overflow-auto',
          list: 'm-0 py-2 px-2 list-none',
          loader: 'hidden',
          option: 'cursor-pointer py-1 text-sm text-surface-700 dark:text-white/80 data-[p-focused=true]:bg-surface-100 data-[p-focused=true]:dark:bg-surface-800 rounded-md',
        }"
        @input="onInput"
        @blur="onBlur"
        @complete="search"
        @option-select="onOptionSelect"
      >
        <template #option="slotProps">
          <div v-tooltip.left="slotProps.option.value" class="flex items-center justify-between gap-4 px-2">
            <span>{{ slotProps.option.token }}</span>
            <div v-if="slotProps.option.isColor" class="border border-surface-200 dark:border-surface-700 w-4 h-4 rounded-full" :style="{ backgroundColor: designerService.resolveColorPlain(slotProps.option.value) }" />
            <div v-else class="text-xs max-w-16 text-ellipsis whitespace-nowrap overflow-hidden">
              {{ slotProps.option.value }}
            </div>
          </div>
        </template>
      </AutoComplete>
      <div v-if="isColorType" class="absolute right-[4px] top-1/2 -mt-2 w-4 h-4 rounded-md border border-surface-300 dark:border-surface-600" :style="{ backgroundColor: previewColor }" />
    </div>
  </div>
</template>
