<script setup lang="ts">
import { computed } from 'vue'
import { useAppState } from '@/composables/useAppState'

const props = defineProps({
  path: {
    type: String,
    default: null,
  },
  root: {
    type: Boolean,
    default: false,
  },
  switchable: {
    type: Boolean,
    default: false,
  },
})

const appState = useAppState()

const sectionName = computed(() => {
  const names = props.path.split('.')
  const filtered = names.filter(n => n !== 'colorScheme' && n !== 'light' && n !== 'dark')
  const lastPart = filtered[filtered.length - 1]
  return capitalize(camelCaseToSpaces(lastPart!))
})
const tokens = computed<Record<string, unknown>>(() => {
  const source = appState.designer.theme.preset!.semantic
  return (getObjectProperty(source, props.path) ?? {}) as Record<string, unknown>
})
const primitiveTokens = computed(() => {
  const primitives: Record<string, unknown> = {}
  const obj = tokens.value
  for (const key in obj) {
    if (Object.hasOwn(obj, key)) {
      const value = obj[key]
      if (!isObject(value)) {
        primitives[key] = value
      }
    }
  }
  return primitives
})
const hasPrimitiveTokens = computed(() => {
  return Object.keys(primitiveTokens.value).length > 0
})
const nestedTokens = computed(() => {
  const groups: Record<string, Record<string, unknown>> = {}
  const obj = tokens.value
  for (const key in obj) {
    if (Object.hasOwn(obj, key)) {
      const value = obj[key]
      if (isObject(value)) {
        groups[key] = value
      }
    }
  }
  return groups
})
const hasNestedTokens = computed(() => {
  return Object.keys(nestedTokens.value).length > 0
})

function camelCaseToSpaces(val: string) {
  return val.replace(/([a-z])([A-Z])/g, '$1 $2')
}
function isObject(val: unknown): val is Record<string, unknown> {
  return val !== null && typeof val === 'object'
}
function getObjectProperty(obj: Record<string, unknown>, path: string): unknown {
  const keys = path.split('.')
  let current: unknown = obj
  for (const key of keys) {
    if (isObject(current) && current[key] !== undefined) {
      current = current[key]
    }
    else {
      return undefined
    }
  }
  return current
}
function capitalize(str: string) {
  if (typeof str !== 'string' || str.length === 0) {
    return str
  }
  return str.charAt(0).toUpperCase() + str.slice(1)
}
</script>

<template>
  <section>
    <div v-if="!root" class="text-sm mb-1 font-semibold text-surface-950 dark:text-surface-0 capitalize">
      {{ sectionName }}
    </div>
    <div v-if="hasPrimitiveTokens" class="grid grid-cols-4 gap-x-2 gap-y-3">
      <template v-for="(t_value, t_name) in primitiveTokens" :key="t_name">
        <DesignTokenField v-model="tokens[t_name]" :name="t_name" :label="camelCaseToSpaces(t_name)" :path="`${path}.${t_name}`" :switchable="switchable" />
      </template>
    </div>
    <template v-if="hasNestedTokens">
      <DesignSemanticSection v-for="(n_value, n_name) in nestedTokens" :key="n_name" :path="`${path}.${n_name}`" :switchable="switchable" class="mt-3" />
    </template>
  </section>
</template>
