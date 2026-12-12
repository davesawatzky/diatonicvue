<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useRouter } from 'vue-router'

defineOptions({ inheritAttrs: false })

const router = useRouter()

const attrs = useAttrs()

const checkRouteName = computed(() => {
  const path = router.currentRoute.value.path
  if (path.lastIndexOf('/') === path.length - 1) {
    return path.slice(0, -1)
  }
  return path
})
const headerTag = computed(() => {
  if (attrs.level === 3) {
    return 'h4'
  }
  else if (attrs.level === 2) {
    return 'h3'
  }
  return 'h2'
})

function onClick(event) {
  const parentElement = event.currentTarget.parentElement
  const hash = window.location.hash.substring(1)
  hash === attrs.id && event.preventDefault()
  setTimeout(() => {
    parentElement.scrollIntoView({
      block: 'start',
    })
  }, 0)
}
</script>

<template>
  <component :is="headerTag" class="doc-section-label">
    {{ $attrs.label }}
    <Tag v-if="$attrs.badge" :value="$attrs.badge?.value ?? $attrs.badge" class="doc-section-label-badge" :severity="$attrs.badge?.severity || 'info'" />
    <NuxtLink :id="$attrs.id" :to="`${checkRouteName}/#${$attrs.id}`" target="_self" @click="onClick"> # </NuxtLink>
  </component>
  <div v-if="$attrs" class="doc-section-description">
    <slot />
  </div>
</template>
