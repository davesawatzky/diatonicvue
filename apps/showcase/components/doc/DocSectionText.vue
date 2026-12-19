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
const badge = computed(() => attrs.badge as { value?: string | number, severity?: string } | undefined)
const anchorId = computed(() => attrs.id as string | undefined)

function onClick(event: Event) {
  const parentElement = (event.currentTarget as HTMLElement).parentElement!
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
    <Tag v-if="badge" :value="badge?.value ?? badge" class="doc-section-label-badge" :severity="badge?.severity || 'info'" />
    <NuxtLink :id="anchorId" :to="`${checkRouteName}/#${$attrs.id}`" target="_self" @click="onClick"> # </NuxtLink>
  </component>
  <div v-if="$attrs" class="doc-section-description">
    <slot />
  </div>
</template>
