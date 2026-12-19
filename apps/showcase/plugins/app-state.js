import DiatonicVue from 'diatonicvue/config'
import { reactive } from 'vue'
import AppTheme from '@/themes/app-theme'

const $appState = {
  install: (Vue) => {
    Vue.config.globalProperties.$appState = reactive({
      preset: 'Aura',
      primary: 'noir',
      surface: null,
      darkTheme: false,
      codeSandbox: false,
      sourceType: 'options-api',
      newsActive: false,
      announcement: null,
      storageKey: 'diatonicvue',
      designer: {
        verified: false,
        csrfToken: null,
        themeLimit: null,
        active: false,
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
      },
    })
  },
}

export default defineNuxtPlugin(async (nuxtApp) => {
  const runtimeConfig = useRuntimeConfig()

  nuxtApp.vueApp.use($appState)

  if (runtimeConfig.public.DEV_ENV === 'hot') {
    nuxtApp.vueApp.use(DiatonicVue, {
      theme: AppTheme,
    })
  }
})
