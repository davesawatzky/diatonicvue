<script setup lang="ts">
import { blockBodyScroll, unblockBodyScroll } from 'diatonicuix/utils/dom'
import { useToast } from 'diatonicvue/usetoast'
import { computed, ref, watch } from 'vue'
import ConfirmDialog from '@/volt/ConfirmDialog.vue'
import Toast from '@/volt/Toast.vue'

const { layoutState } = useVoltLayout()
const route = useRoute()
const toast = useToast()
const sidebarActive = ref(false)

const containerClass = computed(() => {
  return [
    'layout-wrapper',
    {
      'layout-news-active': layoutState.newsActive,
    },
  ]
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

watch(
  () => route.path,
  () => {
    // if (!import.meta.client || typeof window === 'undefined') {
    //     return;
    // }

    sidebarActive.value = false
    unblockBodyScroll('blocked-scroll')
    toast.removeAllGroups()
  },
)
</script>

<template>
  <div :class="containerClass">
    <AppNews />
    <AppTopBar @menubutton-click="onMenuButtonClick" />
    <div class="layout-mask" :class="[{ 'layout-mask-active': sidebarActive }]" @click="onMaskClick" />
    <div class="layout-content">
      <app-menu :active="sidebarActive" />
      <div class="layout-content-slot">
        <slot />
      </div>
    </div>
    <AppFooter />
    <Toast />
    <Toast position="top-left" group="tl" />
    <Toast position="bottom-left" group="bl" />
    <Toast position="bottom-right" group="br" />
    <ConfirmDialog />
  </div>
</template>
