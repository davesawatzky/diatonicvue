<script setup lang="ts">
import { blockBodyScroll, unblockBodyScroll } from '@primeuix/utils/dom'
import { useToast } from 'primevue/usetoast'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAppState } from '@/composables/useAppState'

const router = useRouter()
const appState = useAppState()
const toast = useToast()

const sidebarActive = ref(false)

const containerClass = computed(() => {
  return [
    'layout-wrapper',
    {
      'layout-news-active': appState.newsActive,
    },
  ]
})

watch(() => router.currentRoute.value, () => {
  if (!process.client || typeof window === 'undefined') {
    return
  }
  sidebarActive.value = false
  unblockBodyScroll('blocked-scroll')
  toast.removeAllGroups()
}, {
  immediate: true,
})

function onMenuButtonClick() {
  if (sidebarActive.value) {
    sidebarActive.value = false
    unblockBodyScroll('blocked-scroll')
  }
  else {
    sidebarActive.value = true
    blockBodyScroll('blocked-scroll')
  }
}
function onMaskClick() {
  sidebarActive.value = false
  unblockBodyScroll('blocked-scroll')
}
</script>

<template>
  <div :class="containerClass" :data-p-theme="$appState.theme">
    <AppTopBar @menubutton-click="onMenuButtonClick" />
    <Transition name="px-modal">
      <div v-if="sidebarActive" class="layout-mask" @click="onMaskClick" />
    </Transition>
    <div class="layout-content">
      <app-menu :active="sidebarActive" />
      <div class="layout-content-slot">
        <slot />
      </div>
    </div>
    <ClientOnly fallback-tag="div" fallback="Theme Designer">
      <AppDesigner />
    </ClientOnly>
    <AppFooter />
    <Toast />
    <Toast position="top-left" group="tl" />
    <Toast position="bottom-left" group="bl" />
    <Toast position="bottom-right" group="br" />
  </div>
</template>
