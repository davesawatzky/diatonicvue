<script setup lang="ts">
import { usePreset } from 'diatonicuix/themes'
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'
import { useAppState } from '@/composables/useAppState'
import { useDesignerService } from '@/composables/useDesignerService'

const appState = useAppState()
const toast = useToast()

const designerService = useDesignerService()

interface CustomTokenEntry {
  name: string
  value: string
}

const tokens = ref<CustomTokenEntry[]>([])

function addToken() {
  tokens.value = [
    ...tokens.value,
    { name: '', value: '' },
  ]
}
function removeToken(index: number) {
  tokens.value.splice(index, 1)
}
function save() {
  appState.designer.theme.preset!.extend = {}
  tokens.value.forEach((token) => {
    const {
      name,
      value,
    } = token
    const nestedObj = transformTokenName(name, value)
    mergeObjects(appState.designer.theme.preset!.extend!, nestedObj)
  })
  if (appState.designer.verified) {
    designerService.saveTheme(appState.designer.theme)
  }
  usePreset(appState.designer.theme.preset!)
  designerService.refreshACTokens()
  toast.add({
    severity: 'success',
    summary: 'Success',
    detail: 'Tokens saved',
    life: 3000,
  })
}
function transformTokenName(token: string, value: unknown) {
  const parts = token.split('.')
  const result: Record<string, unknown> = {}
  let current = result
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i]!
    current[part] = current[part] || {}
    current = current[part] as Record<string, unknown>
  }
  current[parts[parts.length - 1]!] = value
  return result
}
function mergeObjects(target: Record<string, unknown>, source: Record<string, unknown>) {
  for (const key in source) {
    if (Object.hasOwn(source, key)) {
      const sourceVal = source[key]
      if (typeof sourceVal === 'object' && sourceVal !== null && !Array.isArray(sourceVal)) {
        target[key] = target[key] || {}
        mergeObjects(target[key] as Record<string, unknown>, sourceVal as Record<string, unknown>)
      }
      else {
        target[key] = sourceVal
      }
    }
  }
  return target
}
function objectToDotNotation(obj: Record<string, unknown>, prefix = '', result: CustomTokenEntry[] = []) {
  for (const key in obj) {
    if (Object.hasOwn(obj, key)) {
      const path = prefix
        ? `${prefix}.${key}`
        : key
      const val = obj[key]
      if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
        objectToDotNotation(val as Record<string, unknown>, path, result)
      }
      else {
        result.push({
          name: path,
          value: String(val ?? ''),
        })
      }
    }
  }
  return result
}

const extend = appState.designer.theme.preset!.extend
tokens.value = []
if (extend) {
  tokens.value = objectToDotNotation(extend)
}
</script>

<template>
  <div class="leading-6 text-muted-color mb-4">
    Extend the theming system with your own design tokens e.g. <span class="font-medium">accent.color</span>. Do not use curly braces in the name field, and ensure that the name does not match any built-in tokens.
  </div>
  <ul v-if="tokens?.length" class="flex flex-col gap-4 list-none p-0 mx-0 mb-4">
    <li v-for="(token, index) of tokens" :key="index" class="first:border-t border-b border-surface-200 dark:border-surface-700 py-2">
      <div class="flex items-center gap-4">
        <label class="flex items-center gap-2 flex-auto">
          <span class="text-sm">Name</span>
          <input
            v-model="token.name"
            type="text"
            class="border border-surface-300 dark:border-surface-600 rounded-lg py-2 px-2 w-full"
            placeholder="custom.token.name"
            maxlength="100"
            :disabled="$appState.designer.theme.origin !== 'web'"
          >
        </label>
        <label class="flex items-center gap-2 flex-auto">
          <span class="text-sm">Value</span>
          <input v-model="token.value" type="text" class="border border-surface-300 dark:border-surface-600 rounded-lg py-2 px-2 w-full" placeholder="token value" maxlength="100" :disabled="$appState.designer.theme.origin !== 'web'">
        </label>
        <button
          type="button"
          class="cursor-pointer inline-flex items-center justify-center ms-auto w-8 h-8 rounded-full bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-400/10 dark:hover:bg-red-400/20 dark:text-red-400 transition-colors duration-200 focus:outline focus:outline-offset-2 focus:outline-red-600 focus:dark:outline-red-400"
          :disabled="$appState.designer.theme.origin !== 'web'"
          @click="removeToken(index)"
        >
          <i class="di di-times" />
        </button>
      </div>
    </li>
  </ul>
  <div class="flex justify-between">
    <button type="button" class="btn-design-outlined" :disabled="$appState.designer.theme.origin !== 'web'" @click="addToken">
      Add New
    </button>
    <button type="button" class="btn-design" :disabled="$appState.designer.theme.origin !== 'web'" @click="save">
      Save
    </button>
  </div>
</template>
