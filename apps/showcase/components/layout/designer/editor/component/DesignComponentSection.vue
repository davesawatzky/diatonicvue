<script setup lang="ts">
import { computed } from 'vue'
import { useAppState } from '@/composables/useAppState'

const props = defineProps({
  componentKey: {
    type: null,
    default: null,
  },
  path: {
    type: null,
    default: null,
  },
})

const appState = useAppState()

const sectionName = computed(() => {
  const names = props.path.split('.')
  return names.filter((n: string) => n !== 'colorScheme' && n !== 'light' && n !== 'dark').map((n: string) => capitalize(camelCaseToSpaces(n))).join(' ')
})
const tokens = computed<Record<string, unknown>>(() => {
  const source = appState.designer.theme.preset!.components[props.componentKey]
  return (getObjectProperty(source, props.path) ?? {}) as Record<string, unknown>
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
    <div class="text-sm mb-1 font-semibold text-surface-950 dark:text-surface-0 capitalize">
      {{ sectionName }}
    </div>
    <div class="grid grid-cols-4 gap-x-2 gap-y-3">
      <template v-for="(t_value, t_name) in tokens" :key="t_name">
        <DesignTokenField v-if="!isObject(t_value)" v-model="tokens[t_name]" :name="t_name" :label="camelCaseToSpaces(t_name)" :component-key="componentKey" :path="`${path}.${t_name}`" switchable />
      </template>
    </div>
    <template v-if="hasNestedTokens">
      <DesignComponentSection v-for="(n_value, n_name) in nestedTokens" :key="n_name" :component-key="componentKey" :path="`${path}.${n_name}`" class="mt-3" switchable />
    </template>
  </section>
</template>
