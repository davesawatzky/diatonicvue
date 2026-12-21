<script setup lang="ts">
import { findSingle, getHeight, getOffset, getWindowScrollTop, isVisible } from 'diatonicuix/utils/dom'
import { isNotEmpty } from 'diatonicuix/utils/object'
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps(['docs'])

const router = useRouter()
const nav = useTemplateRef<HTMLElement>('nav')

const activeId = ref<string | null>(null)

let isScrollBlocked = false
let scrollEndTimer: ReturnType<typeof setTimeout> | undefined
let topbarHeight = 0

const checkRouteName = computed(() => {
  const path = router.currentRoute.value.path

  if (path.lastIndexOf('/') === path.length - 1) {
    return path.slice(0, -1)
  }

  return path
})

watch(() => router.currentRoute.value.hash, () => {
  scrollCurrentUrl()
})

onMounted(() => {
  scrollCurrentUrl()

  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  // passive omitted on removal: the DOM ignores it there (and TS 6's EventListenerOptions lacks it)
  window.removeEventListener('scroll', onScroll)
})

function onScroll() {
  if (!isScrollBlocked) {
    const labels = [
      ...document.querySelectorAll<HTMLElement>(':is(h1,h2,h3).doc-section-label'),
    ].filter(el => isVisible(el))

    const windowScrollTop = getWindowScrollTop()

    labels.forEach((label) => {
      const { top } = getOffset(label)
      const threshold = getThreshold(label)

      if ((top as number) - threshold <= windowScrollTop) {
        const link = findSingle(label, 'a')

        activeId.value = link!.id
      }
    })
  }

  clearTimeout(scrollEndTimer)
  scrollEndTimer = setTimeout(() => {
    isScrollBlocked = false

    const activeItem = findSingle(nav.value!, '.active-navbar-item')

    activeItem && activeItem.scrollIntoView({ block: 'nearest', inline: 'start' })
  }, 50)
}

function scrollToLabelById(id: string, behavior: ScrollBehavior = 'smooth') {
  const label = document.getElementById(id)

  label && label.parentElement?.scrollIntoView({ block: 'start', behavior })
}

function onButtonClick(doc: { id: string }) {
  router.push(`${checkRouteName.value}/#${doc.id}`)
  setTimeout(() => {
    activeId.value = doc.id
    scrollToLabelById(doc.id, 'smooth')
    isScrollBlocked = true
  }, 1)
}

function getThreshold(label: HTMLElement) {
  if (!topbarHeight) {
    const topbar = findSingle(document.body, '.layout-topbar') as HTMLElement | null

    topbarHeight = topbar
      ? getHeight(topbar)
      : 0
  }

  return topbarHeight + getHeight(label) * 1.5
}

function scrollCurrentUrl() {
  const hash = window.location.hash.substring(1)
  const hasHash = isNotEmpty(hash)
  const id = hasHash
    ? hash
    : (props.docs[0] || {}).id

  activeId.value = id
  hasHash
  && setTimeout(() => {
    scrollToLabelById(id)
  }, 1)
}
</script>

<template>
  <ul ref="nav" class="doc-section-nav">
    <li v-for="doc of docs" :key="doc.label" class="navbar-item" :class="[{ 'active-navbar-item': activeId === doc.id }]">
      <div class="navbar-item-content">
        <button @click="onButtonClick(doc)">
          {{ doc.label }}
        </button>
      </div>

      <template v-if="doc.children">
        <ul>
          <li v-for="child of doc.children" :key="child.label" class="navbar-item" :class="[{ 'active-navbar-item': activeId === child.id }]">
            <div class="navbar-item-content">
              <button @click="onButtonClick(child)">
                {{ child.label }}
              </button>
            </div>
          </li>
        </ul>
      </template>
    </li>
  </ul>
</template>
