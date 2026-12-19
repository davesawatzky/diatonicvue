<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import EventBus from '@/app/AppEventBus'
import { useAppState } from '@/composables/useAppState'

const appState = useAppState()

function darkModeToggleListener(evt: unknown) {
  const event = evt as { dark: boolean }
  if (!document.startViewTransition) {
    toggleDarkMode(event)
    return
  }
  document.startViewTransition(() => toggleDarkMode(event))
}
function toggleDarkMode(event: { dark: boolean }) {
  const isDark = event.dark
  if (isDark)
    document.documentElement.classList.add('p-dark')
  else
    document.documentElement.classList.remove('p-dark')
  appState.darkTheme = isDark
  EventBus.emit('dark-mode-toggle-complete')
}

onMounted(() => {
  EventBus.on('dark-mode-toggle', darkModeToggleListener)
})
onBeforeUnmount(() => {
  EventBus.off('dark-mode-toggle', darkModeToggleListener)
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
