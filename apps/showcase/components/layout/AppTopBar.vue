<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import EventBus from '@/app/AppEventBus'
import { useAppState } from '@/composables/useAppState'

defineProps({
  showMenuButton: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['menubutton-click'])

const appState = useAppState()

const versions = ref([
  {
    name: 'v4',
    url: 'https://v4.diatonicvue.org',
  },
  {
    name: 'v3',
    url: 'https://v3.diatonicvue.org',
  },
])

let scrollListener: (() => void) | null = null
let container: Element | null = null

function onMenuButtonClick(event: Event) {
  emit('menubutton-click', event)
}
function toggleDarkMode() {
  EventBus.emit('dark-mode-toggle', {
    dark: !appState.darkTheme,
  })
}
function bindScrollListener() {
  if (!scrollListener && container) {
    scrollListener = () => {
      if (window.scrollY > 0)
        container?.classList.add('layout-topbar-sticky')
      else container?.classList.remove('layout-topbar-sticky')
    }
  }
  if (scrollListener)
    window.addEventListener('scroll', scrollListener)
}
function unbindScrollListener() {
  if (scrollListener) {
    window.removeEventListener('scroll', scrollListener)
    scrollListener = null
  }
}
function containerRef(el: Element | ComponentPublicInstance | null) {
  container = el instanceof Element
    ? el
    : null
}
function toggleDesigner() {
  appState.designer.active = !appState.designer.active
}

onMounted(() => {
  bindScrollListener()
})
onBeforeUnmount(() => {
  if (scrollListener) {
    unbindScrollListener()
  }
})
</script>

<template>
  <div
    :ref="containerRef"
    class="layout-topbar"
  >
    <div class="layout-topbar-inner">
      <div class="layout-topbar-logo-container">
        <DiatonicVueNuxtLink
          to="/"
          class="layout-topbar-logo"
          aria-label="DiatonicVue logo"
        >
          <div class="text-4xl font-semibold">
            DiatonicVue
          </div>
        </DiatonicVueNuxtLink>
      </div>

      <ul class="topbar-items">
        <li>
          <a
            href="https://github.com/davesawatzky/diatonicvue"
            target="_blank"
            rel="noopener noreferrer"
            class="topbar-item"
          >
            <i class="di di-github" />
          </a>
        </li>
        <li>
          <a
            href="https://github.com/davesawatzky/diatonicvue/discussions"
            target="_blank"
            rel="noopener noreferrer"
            class="topbar-item"
          >
            <i class="di di-comments" />
          </a>
        </li>
        <li>
          <button
            type="button"
            class="topbar-item"
            @click="toggleDarkMode"
          >
            <i
              class="di"
              :class="[{ 'di-moon': $appState.darkTheme, 'di-sun': !$appState.darkTheme }]"
            />
          </button>
        </li>
        <li>
          <button
            v-styleclass="{ selector: '@next', enterFromClass: 'hidden', enterActiveClass: 'px-overlay-enter-active', leaveToClass: 'hidden', leaveActiveClass: 'px-overlay-leave-active', hideOnOutsideClick: true }"
            type="button"
            class="topbar-item config-item"
          >
            <i class="di di-palette" />
          </button>
          <AppConfigurator />
        </li>
        <li v-if="false">
          <button
            type="button"
            class="topbar-item relative group overflow-hidden border-transparent!"
            @click="toggleDesigner"
          >
            <span
              style="animation-duration: 2s; background: conic-gradient(from 90deg, #f97316, #f59e0b, #eab308, #84cc16, #22c55e, #10b981, #14b8a6, #06b6d4, #0ea5e9, #3b82f6, #6366f1, #8b5cf6, #a855f7, #d946ef, #ec4899, #f43f5e)"
              class="absolute -top-5 -left-5 w-20 h-20 animate-spin"
            />
            <span
              style="inset: 1px; border-radius: 4px"
              class="absolute z-2 bg-surface-0 dark:bg-surface-900 transition-all"
            />
            <i class="di di-cog z-10" />
          </button>
        </li>
        <li>
          <!-- <button
            v-styleclass="{selector: '@next', enterFromClass: 'hidden', enterActiveClass: 'px-overlay-enter-active', leaveToClass: 'hidden', leaveActiveClass: 'px-overlay-leave-active', hideOnOutsideClick: true}"
            type="button"
            style="max-width: 8rem"
            class="topbar-item version-item"
          >
            <span class="version-text">{{ versions[0]?.name }}</span>
            <span class="version-icon di di-angle-down" />
          </button> -->

          <!-- <div class="versions-panel hidden">
            <ul>
              <li
                v-for="version in versions"
                :key="version.name"
                role="none"
              >
                <a :href="version.url">
                  <span>DiatonicVue {{ version.name }}</span>
                </a>
              </li>
            </ul>
          </div> -->
        </li>
        <li
          v-if="showMenuButton"
          class="menu-button"
        >
          <button
            type="button"
            class="topbar-item menu-button"
            aria-haspopup
            aria-label="Menu"
            @click="onMenuButtonClick"
          >
            <i class="di di-bars" />
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>
