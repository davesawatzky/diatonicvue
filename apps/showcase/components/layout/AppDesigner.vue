<script setup lang="ts">
import type { DesignerTheme, DesignerThemeSummary } from '@/composables/useAppState'
import type { DesignerService } from '@/composables/useDesignerService'
import { $dt, usePreset } from 'diatonicuix/themes'
import { useToast } from 'diatonicvue/usetoast'
import { computed, provide, ref } from 'vue'
import EventBus from '@/app/AppEventBus'
import { useAppState } from '@/composables/useAppState'

const runtimeConfig = useRuntimeConfig()
const designerApiUrl = runtimeConfig.public.designerApiUrl

const appState = useAppState()
const toast = useToast()

provide('designerService', {
  refreshACTokens,
  saveTheme,
  downloadTheme,
  activateTheme,
  applyTheme,
  applyFont,
  resolveColor,
  resolveColorPlain,
} satisfies DesignerService)

const deferredTabs = ref(true)

const viewTitle = computed(() => {
  const view = appState.designer.activeView
  if (view === 'dashboard') {
    return 'Theme Designer'
  }
  else if (view === 'create_theme') {
    return 'Create Theme'
  }
  else if (view === 'editor') {
    return appState.designer.theme.name
  }
  return null
})

/* async mounted() {
        const { data, error } = await $fetch(this.designerApiUrl + '/license/restore', {
            credentials: 'include'
        });

        if (error) {
            this.$toast.add({ severity: 'error', summary: 'An Error Occurred', detail: error.message, life: 3000 });
        } else {
            this.$appState.designer.verified = data.valid;

            if (data.valid) {
                this.$appState.designer.csrfToken = data.csrfToken;
                this.$appState.designer.themeLimit = data.themeLimit;
            }
        }
    }, */

function onShow() {
  deferredTabs.value = false
}
function onHide() {
  deferredTabs.value = true
}
async function downloadTheme(theme: { t_key?: string | null, t_name?: string | null }) {
  if (!appState.designer.verified) {
    toast.add({
      severity: 'error',
      summary: 'Not Available',
      detail: 'A license is required for download.',
      life: 3000,
    })
  }
  else {
    try {
      const response = await $fetch<Blob>(`${designerApiUrl}/theme/download/${theme.t_key}`, {
        responseType: 'blob',
        credentials: 'include',
        headers: {
          'X-CSRF-Token': appState.designer.csrfToken!,
        },
        query: {
          library: 'diatonicvue',
        },
      })
      const blobUrl = window.URL.createObjectURL(response)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = `${theme.t_name}.zip`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)
    }
    catch (err) {
      toast.add({
        severity: 'error',
        summary: 'An Error Occurred',
        detail: 'Failed to download file',
        life: 3000,
      })
    }
  }
}
async function saveTheme(theme: DesignerTheme) {
  if (theme.origin === 'web') {
    const {
      error,
    } = await $fetch<{ error?: { message: string } }>(`${designerApiUrl}/theme/update`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'X-CSRF-Token': appState.designer.csrfToken!,
      },
      body: {
        key: theme.key,
        preset: theme.preset,
        config: theme.config,
      },
    })
    if (error) {
      toast.add({
        severity: 'error',
        summary: 'An error occured',
        detail: error.message,
        life: 3000,
      })
    }
  }
}
function applyTheme(theme: DesignerTheme) {
  if (appState.designer.verified) {
    saveTheme(theme)
    refreshACTokens()
  }
  usePreset(theme.preset!)
  EventBus.emit('theme-palette-change')
}
function camelCaseToDotCase(name: string) {
  return name.replace(/([a-z])([A-Z])/g, '$1.$2').replace(/([a-z])(\d)/gi, '$1.$2').toLowerCase()
}
function generateACTokens(parentPath: string | null, obj: Record<string, unknown>) {
  for (const key in obj) {
    if (key === 'dark' || key === 'components' || key === 'directives') {
      continue
    }
    const entry = obj[key]
    if (key === 'primitive' || key === 'semantic' || key === 'colorScheme' || key === 'light' || key === 'extend') {
      generateACTokens(null, entry as Record<string, unknown>)
    }
    else {
      if (typeof entry === 'object' && entry !== null) {
        generateACTokens(parentPath
          ? `${parentPath}.${key}`
          : key, entry as Record<string, unknown>)
      }
      else {
        const regex = /\.\d+$/
        const tokenName = camelCaseToDotCase(parentPath
          ? `${parentPath}.${key}`
          : key)
        const tokenValue = String(entry ?? '')
        const isColor = tokenName.includes('color') || tokenName.includes('background') || regex.test(tokenName) || tokenValue.startsWith('#') || tokenValue.startsWith('rgb') || tokenValue.startsWith('hsl') || tokenValue.startsWith('oklch')
        appState.designer.acTokens.push({
          token: tokenName,
          label: `{${tokenName}}`,
          variable: $dt(tokenName).variable,
          value: tokenValue,
          isColor,
        })
      }
    }
  }
}
function refreshACTokens() {
  appState.designer.acTokens = []
  if (appState.designer.theme.preset)
    generateACTokens(null, appState.designer.theme.preset as unknown as Record<string, unknown>)
}
function openDashboard() {
  appState.designer.activeView = 'dashboard'
}
function applyFont(fontFamily: string) {
  if (fontFamily !== 'Inter var') {
    loadFont(fontFamily, 400)
    loadFont(fontFamily, 500)
    loadFont(fontFamily, 600)
    loadFont(fontFamily, 700)
  }
  else {
    document.body.style.fontFamily = `"Inter var", sans-serif`
  }
}
async function loadFont(fontFamily: string, weight: number) {
  try {
    const fontFamilyPath = fontFamily.toLowerCase().replace(/\s+/g, '-')
    const fontUrl = `https://fonts.bunny.net/${fontFamilyPath}/files/${fontFamilyPath}-latin-${weight}-normal.woff2`
    const font = new FontFace(fontFamily, `url(${fontUrl})`, {
      weight: weight.toString(),
      style: 'normal',
    })
    const loadedFont = await font.load()
    document.fonts.add(loadedFont)
    document.body.style.fontFamily = `"${fontFamily}", sans-serif`
    return loadedFont
  }
  catch (error) {
    // silent fail as some fonts may have not all the font weights
  }
}
function toggleDarkMode() {
  EventBus.emit('dark-mode-toggle', {
    dark: !appState.darkTheme,
  })
}
function activateTheme(data: DesignerThemeSummary) {
  appState.designer.theme = {
    key: data.t_key,
    name: data.t_name,
    preset: typeof data.t_preset === 'string'
      ? JSON.parse(data.t_preset)
      : data.t_preset,
    config: typeof data.t_config === 'string'
      ? JSON.parse(data.t_config)
      : data.t_config,
    origin: data.t_origin,
  }
  usePreset(appState.designer.theme.preset!)
  applyFont(appState.designer.theme.config!.font_family)
  document.documentElement.style.fontSize = appState.designer.theme.config!.font_size
  refreshACTokens()
}
function resolveColor(token: string | undefined): string | undefined {
  if (token && token.startsWith('{') && token.endsWith('}')) {
    const cssVariable = $dt(token).variable.slice(4, -1)
    const color = getComputedStyle(document.documentElement).getPropertyValue(cssVariable)
    return removeAlphaTransparency(color)
  }
  else {
    return removeAlphaTransparency(token)
  }
}
function resolveColorPlain(color: string | undefined): string | undefined {
  if (color && color.startsWith('{') && color.endsWith('}')) {
    return $dt(color).variable
  }
  else {
    return color
  }
}
function removeAlphaTransparency(color: string | undefined): string | undefined {
  if (color && /^#[0-9a-f]{8}$/i.test(color)) {
    return color.slice(0, 7)
  }
  return color
}
</script>

<template>
  <Drawer v-model:visible="$appState.designer.active" position="right" class="designer w-screen! md:w-[48rem]!" :modal="false" :dismissable="false" @after-show="onShow" @after-hide="onHide">
    <template #container="{ closeCallback }">
      <div class="flex items-center justify-between p-5">
        <div class="flex items-center gap-2">
          <button v-if="$appState.designer.activeView !== 'dashboard'" type="button" class="icon-btn" @click="openDashboard">
            <i class="di di-chevron-left" />
          </button>
          <span class="font-bold text-xl">{{ viewTitle }}</span>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" class="icon-btn" @click="toggleDarkMode">
            <i class="di" :class="[{ 'di-moon': $appState.darkTheme, 'di-sun': !$appState.darkTheme }]" />
          </button>
          <button type="button" class="icon-btn" @click="closeCallback">
            <i class="di di-times" />
          </button>
        </div>
      </div>

      <div class="flex-auto overflow-auto pb-5 px-5">
        <DesignDashboard v-if="$appState.designer.activeView === 'dashboard'" />
        <DesignCreateTheme v-else-if="$appState.designer.activeView === 'create_theme'" />
        <DesignEditor v-else-if="$appState.designer.activeView === 'editor'" :deferred="deferredTabs" />
      </div>

      <div class="p-5">
        <DesignEditorFooter v-if="$appState.designer.activeView === 'editor'" />
      </div>
    </template>
  </Drawer>
  <ConfirmDialog group="designer" />
</template>
