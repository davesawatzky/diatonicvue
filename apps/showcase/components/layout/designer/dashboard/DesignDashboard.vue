<script setup lang="ts">
import type Menu from 'diatonicvue/menu'
import type { DesignerThemeSummary } from '@/composables/useAppState'
import { usePreset } from 'diatonicuix/themes'
import Aura from 'diatonicuix/themes/aura'
import { useConfirm } from 'diatonicvue/useconfirm'
import { useToast } from 'diatonicvue/usetoast'
import { computed, onBeforeUnmount, ref } from 'vue'
import { useAppState } from '@/composables/useAppState'
import { useDesignerService } from '@/composables/useDesignerService'

const runtimeConfig = useRuntimeConfig()
const designerApiUrl = runtimeConfig.public.designerApiUrl

const confirm = useConfirm()
const appState = useAppState()
const toast = useToast()

const designerService = useDesignerService()

const licenseKey = ref<string | null>(null)
const otp = ref<string | null>(null)
const loading = ref(false)
const currentTheme = ref<DesignerThemeSummary | null>(null)
const themeOptions = ref([
  {
    label: 'Delete',
    icon: 'di di-times',
    command: () => {
      confirm.require({
        group: 'designer',
        message: 'Are you sure you want to delete this theme?',
        header: 'Confirmation',
        icon: 'di di-exclamation-triangle',
        acceptProps: {
          severity: 'contrast',
        },
        rejectProps: {
          severity: 'secondary',
        },
        accept: () => {
          deleteTheme(currentTheme.value!)
        },
      })
    },
  },
  {
    label: 'Duplicate',
    icon: 'di di-copy',
    command: () => {
      duplicateTheme(currentTheme.value!)
    },
  },
  {
    label: 'Download',
    icon: 'di di-download',
    command: () => {
      designerService.downloadTheme(currentTheme.value!)
    },
  },
])
const themeMenu = ref<InstanceType<typeof Menu> | null>(null)

const themeLimitReached = computed(() => {
  return appState.designer.themeLimit
    ? appState.designer.themeLimit === appState.designer.themes.length
    : false
})
const themeUsageRatio = computed(() => {
  return appState.designer.themeLimit
    ? 100 * (appState.designer.themes.length / appState.designer.themeLimit)
    : 0
})
const coverImage = computed(() => {
  return appState.darkTheme ? 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/common.images/designer/editor-intro-dark.png' : 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/common.images/designer/editor-intro.png'
})

let scrollListener: (() => void) | null = null

async function activate() {
  const {
    data,
    error,
  } = await $fetch<{ data: { valid: boolean, csrfToken: string, themeLimit: number }, error?: { message: string } }>(`${designerApiUrl}/license/signin/${licenseKey.value}`, {
    credentials: 'include',
    query: {
      passkey: otp.value,
    },
  })
  if (error) {
    toast.add({
      severity: 'error',
      summary: 'An Error Occurred',
      detail: error.message,
      life: 3000,
    })
  }
  else {
    if (data.valid) {
      appState.designer.verified = true
      appState.designer.csrfToken = data.csrfToken
      appState.designer.themeLimit = data.themeLimit
      loadThemes()
      toast.add({
        severity: 'success',
        summary: 'Success',
        detail: 'License is activated.',
        life: 3000,
      })
    }
    else {
      toast.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Invalid key.',
        life: 3000,
      })
      appState.designer.themes = []
    }
  }
}
async function signOut() {
  const {
    data,
  } = await $fetch<{ data: { signout: boolean } }>(`${designerApiUrl}/license/signout/`, {
    credentials: 'include',
  })
  if (data.signout) {
    appState.designer = {
      verified: false,
      ticket: null,
      themeLimit: null,
      active: true,
      activeView: 'dashboard',
      activeTab: '0',
      theme: {
        key: null,
        name: null,
        preset: null,
        config: null,
      },
      acTokens: [],
      themes: [],
    }
    licenseKey.value = null
    otp.value = null
    currentTheme.value = null
    usePreset(Aura)
  }
}
function openNewTheme() {
  if (!themeLimitReached.value) {
    appState.designer.activeView = 'create_theme'
  }
}
async function loadThemes() {
  loading.value = true
  const {
    data,
    error,
  } = await $fetch<{ data: DesignerThemeSummary[], error?: { message: string } }>(`${designerApiUrl}/theme/list/`, {
    credentials: 'include',
    headers: {
      'X-CSRF-Token': appState.designer.csrfToken!,
    },
  })
  if (error) {
    toast.add({
      severity: 'error',
      summary: 'An Error Occurred',
      detail: error.message,
      life: 3000,
    })
  }
  else {
    appState.designer.themes = data
  }
  loading.value = false
}
async function loadTheme(theme: DesignerThemeSummary) {
  const {
    data,
    error,
  } = await $fetch<{ data: DesignerThemeSummary, error?: { message: string } }>(`${designerApiUrl}/theme/load/${theme.t_key}`, {
    credentials: 'include',
    headers: {
      'X-CSRF-Token': appState.designer.csrfToken!,
    },
  })
  if (error) {
    toast.add({
      severity: 'error',
      summary: 'An Error Occurred',
      detail: error.message,
      life: 3000,
    })
  }
  else {
    designerService.activateTheme(data)
    appState.designer.activeTab = '0'
    appState.designer.activeView = 'editor'
  }
}
async function renameTheme(theme: DesignerThemeSummary) {
  if (theme.t_name && theme.t_name.trim().length && theme.t_origin === 'web') {
    const {
      error,
    } = await $fetch<{ error?: { message: string } }>(`${designerApiUrl}/theme/rename/${theme.t_key}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'X-CSRF-Token': appState.designer.csrfToken!,
      },
      body: {
        name: theme.t_name,
      },
    })
    if (error) {
      toast.add({
        severity: 'error',
        summary: 'An Error Occurred',
        detail: error.message,
        life: 3000,
      })
    }
  }
}
function onThemeNameEnterKey(event: Event) {
  (event.target as HTMLElement).blur()
}
function onThemeNameEscape(event: Event) {
  (event.target as HTMLElement).blur()
  event.stopPropagation()
}
async function deleteTheme(theme: DesignerThemeSummary) {
  const {
    error,
  } = await $fetch<{ error?: { message: string } }>(`${designerApiUrl}/theme/delete/${theme.t_key}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: {
      'X-CSRF-Token': appState.designer.csrfToken!,
    },
  })
  if (error) {
    toast.add({
      severity: 'error',
      summary: 'An Error Occurred',
      detail: error.message,
      life: 3000,
    })
  }
  else {
    loadThemes()
  }
}
async function duplicateTheme(theme: DesignerThemeSummary) {
  const {
    error,
  } = await $fetch<{ error?: { message: string } }>(`${designerApiUrl}/theme/duplicate/${theme.t_key}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'X-CSRF-Token': appState.designer.csrfToken!,
    },
  })
  if (error) {
    toast.add({
      severity: 'error',
      summary: 'An Error Occurred',
      detail: error.message,
      life: 3000,
    })
  }
  else {
    loadThemes()
  }
}
function formatTimestamp(timestamp: string | number) {
  const date = new Date(timestamp)
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }
  return date.toLocaleString('en-US', options)
}
function toggleMenuOptions(event: Event, theme: DesignerThemeSummary) {
  currentTheme.value = theme
  themeMenu.value?.toggle(event)
}
function onMenuShow() {
  bindScrollListener()
}
function onMenuHide() {
  unbindScrollListener()
}
function bindScrollListener() {
  if (!scrollListener) {
    scrollListener = () => {
      themeMenu.value?.hide()
    }
    window.addEventListener('scroll', scrollListener)
  }
}
function unbindScrollListener() {
  if (scrollListener) {
    window.removeEventListener('scroll', scrollListener)
    scrollListener = null
  }
}
function abbrThemeName(theme: DesignerThemeSummary) {
  return theme.t_name
    ? theme.t_name.substring(0, 2)
    : 'UT'
}

if (appState.designer.verified) {
  loadThemes()
}

onBeforeUnmount(() => {
  unbindScrollListener()
})
</script>

<template>
  <div
    style="border-radius: 50px"
    class="overflow-hidden mb-8"
  >
    <NuxtLink
      to="/designer"
      class="block"
    >
      <img
        alt="DiatonicVue Designer"
        :src="coverImage"
        class="w-full"
      >
    </NuxtLink>
  </div>

  <div class="text-lg font-semibold mb-2">
    Authenticate
  </div>
  <div v-if="!$appState.designer.verified">
    <span class="block leading-6 mb-4">Theme Designer is the ultimate tool to customize and design your own themes
      featuring a visual editor, figma to theme code, cloud storage, and migration assistant. <NuxtLink
        to="/designer"
        class="doc-link"
      >Discover</NuxtLink> more about
      the Theme Designer by visiting the detailed <NuxtLink
        to="/designer/guide"
        class="doc-link"
      >documentation</NuxtLink>.</span>
    <span class="block leading-6 mb-4">A license can be purchased from <a
      href="https://primeui.store/designer"
      class="doc-link"
      rel="noopener noreferrer"
    >PrimeStore</a>, if you do not have a license key, you are still able to experience the Designer in trial mode.
      Note that
      in trial mode, downloads, figma to theme code, migration assistant and cloud storage are not available.</span>
    <span class="block leading-6 mb-4">Sign-in at <a
      href="https://primeui.store/designer"
      class="doc-link"
      rel="noopener noreferrer"
    >PrimeStore</a> to retrieve your license key along with the pass key.</span>
  </div>
  <form
    v-if="!$appState.designer.verified"
    class="flex gap-4"
    @submit.prevent
  >
    <input
      v-model="licenseKey"
      type="password"
      autocomplete="off"
      class="px-3 py-2 rounded-md border border-surface-300 dark:border-surface-700 flex-1"
      placeholder="License Key"
    >
    <input
      v-model="otp"
      autocomplete="off"
      class="px-3 py-2 rounded-md border border-surface-300 dark:border-surface-700"
      placeholder="Pass Key"
    >
    <button
      type="button"
      class="btn-design"
      @click="activate()"
    >
      Activate
    </button>
  </form>
  <form
    v-else
    class="flex gap-4"
    @submit.prevent
  >
    <input
      value="***********************************************************"
      type="password"
      autocomplete="off"
      class="px-3 py-2 rounded-md border border-surface-300 dark:border-surface-700 flex-1"
      placeholder="License Key"
      disabled
    >
    <button
      type="button"
      class="btn-design"
      @click="signOut"
    >
      Sign Out
    </button>
  </form>

  <div class="flex justify-between items-center mb-2 mt-6">
    <span class="text-lg font-semibold">My Themes</span>
    <div
      v-if="$appState.designer.themeLimit"
      class="flex items-center gap-2"
    >
      <span class="text-muted-color text-xs">{{ $appState.designer.themes.length }} /
        {{ $appState.designer.themeLimit }}</span>
      <div class="h-2 border rounded-md w-32 overflow-hidden">
        <div
          class="bg-zinc-950 dark:bg-white h-full"
          :style="{ width: `${themeUsageRatio}%` }"
        />
      </div>
    </div>
  </div>
  <span class="block text-muted-color leading-6 mb-4">Continue editing your existing themes or build a new one.</span>
  <div class="flex flex-wrap gap-4">
    <button
      type="button"
      class="rounded-xl h-32 w-32 bg-transparent border border-surface-200 dark:border-surface-700 text-black dark:text-white"
      :class="[
        { 'opacity-50 cursor-auto': themeLimitReached, 'hover:border-surface-400 dark:hover:border-surface-500': !themeLimitReached },
      ]"
      @click="openNewTheme"
    >
      <i class="di di-plus" />
    </button>
    <div
      v-for="theme of $appState.designer.themes"
      :key="theme.t_key"
      class="flex flex-col gap-2 relative"
    >
      <button
        type="button"
        class="relative rounded-xl h-32 w-32 px-4 overflow-hidden text-ellipsis bg-transparent border border-surface-200 dark:border-surface-700 hover:border-surface-400 dark:hover:border-surface-500 text-black dark:text-white"
        @click="loadTheme(theme)"
      >
        <span class="text-2xl uppercase font-bold">{{ abbrThemeName(theme) }}</span>

        <span
          v-if="theme.t_origin !== 'web'"
          class="absolute bottom-2 inset-s-0 text-xs text-muted-color ms-start w-full"
        >View Only</span>
      </button>
      <div class="flex flex-col items-center gap-1">
        <div class="group flex items-center gap-2 relative">
          <input
            v-model="theme.t_name"
            type="text"
            class="w-24 text-sm px-2 text-center pr-4t"
            :class="[{ 'bg-red-50 dark:bg-red-500/30': !theme.t_name, 'bg-transparent': theme.t_name }]"
            maxlength="100"
            :disabled="theme.t_origin !== 'web'"
            @blur="renameTheme(theme)"
            @keydown.enter="onThemeNameEnterKey($event)"
            @keydown.escape="onThemeNameEscape($event)"
          >
          <i
            v-if="theme.t_origin === 'web'"
            class="hidden group-hover:block di di-pencil text-xs! absolute top-50 text-muted-color"
            style="right: 2px"
          />
        </div>
        <span class="text-muted-color text-xs">{{ formatTimestamp(theme.t_last_updated) }}</span>
      </div>
      <button
        type="button"
        class="hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-500 dark:text-surface-400 flex absolute top-1 right-1 w-8 h-8 rounded-lg items-center justify-center"
        @click="toggleMenuOptions($event, theme)"
      >
        <i class="di di-ellipsis-h text-xs!" />
      </button>
    </div>
    <Menu
      ref="themeMenu"
      :model="themeOptions"
      :popup="true"
      @show="onMenuShow"
      @hide="onMenuHide"
    />
  </div>
</template>
