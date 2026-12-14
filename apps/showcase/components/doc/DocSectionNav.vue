<script setup lang="ts">
import { findSingle, getHeight, getOffset, getWindowScrollTop, isVisible } from '@primeuix/utils/dom'
import { isNotEmpty } from '@primeuix/utils/object'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const props = defineProps(['docs'])
const route = useRoute()
const router = useRouter()

const activeId = ref<string | null>(null)
const isScrollBlocked = ref(false)
const scrollEndTimer = ref<ReturnType<typeof setTimeout> | null>(null)
const topbarHeight = ref(0)
const ad = ref<(typeof ads.value)[number] | null>(null)
const ads = ref([
  {
    lightImage: 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/common.images/ads/primeblocks-menu-light.jpg',
    darkImage: 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/common.images/ads/primeblocks-menu-dark.jpg',
    title: 'PrimeBlocks',
    details: '490+ ready to use UI blocks crafted with PrimeVue and Tailwind CSS.',
    href: 'https://primeblocks.org',
  },
  {
    lightImage: 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/common.images/ads/primeone-menu-light.jpg',
    darkImage: 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/common.images/ads/primeone-menu-dark.jpg',
    title: 'Figma UI Kit',
    details: 'The official Figma UI Kit for Prime UI libraries, the essential resource for designing with PrimeOne components.',
    to: '/uikit',
  },
  {
    lightImage: 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/common.images/ads/templates-menu-light.jpg',
    darkImage: 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/common.images/ads/templates-menu-dark.jpg',
    title: 'Templates',
    details: 'Highly customizable application templates to get started in no time with style. Designed and implemented by PrimeTek.',
    to: '/templates',
  },
  {
    lightImage: 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/common.images/ads/themedesigner-menu-light.jpg',
    darkImage: 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/common.images/ads/themedesigner-menu-dark.jpg',
    title: 'Theme Designer',
    details: 'Theme Designer is the ultimate tool to customize and design your own themes featuring a visual editor, figma to theme code, cloud storage, and migration assistant.',
    to: '/designer',
  },
  {
    lightImage: 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/common.images/ads/volt-menu-light.jpg',
    darkImage: 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/common.images/ads/volt-menu-dark.jpg',
    title: 'Volt UI',
    details: 'Craft your own UI component library with Unstyled PrimeVue and Tailwind CSS',
    href: 'https://volt.primevue.org',
  },
])
const nav = ref<HTMLElement | null>(null)

const checkRouteName = computed(() => {
  const path = router.currentRoute.value.path
  if (path.lastIndexOf('/') === path.length - 1) {
    return path.slice(0, -1)
  }
  return path
})

watch(() => route.hash, () => {
  scrollCurrentUrl()
})

function onScroll() {
  if (!isScrollBlocked.value) {
    const labels = [
      ...document.querySelectorAll(':is(h1,h2,h3).doc-section-label'),
    ].filter(el => isVisible(el as HTMLElement))
    const windowScrollTop = getWindowScrollTop()
    labels.forEach((label) => {
      const {
        top,
      } = getOffset(label)
      const threshold = getThreshold(label)
      if ((top as number) - threshold <= windowScrollTop) {
        const link = findSingle(label, 'a')
        activeId.value = link!.id
      }
    })
  }
  clearTimeout(scrollEndTimer.value!)
  scrollEndTimer.value = setTimeout(() => {
    isScrollBlocked.value = false
    const activeItem = findSingle(nav.value!, '.active-navbar-item')
    activeItem && activeItem.scrollIntoView({
      block: 'nearest',
      inline: 'start',
    })
  }, 50)
}
function scrollToLabelById(id: string, behavior: ScrollBehavior = 'smooth') {
  const label = document.getElementById(id)
  label && label.parentElement!.scrollIntoView({
    block: 'start',
    behavior,
  })
}
function onButtonClick(doc: any) {
  router.push(`${checkRouteName.value}/#${doc.id}`)
  setTimeout(() => {
    activeId.value = doc.id
    scrollToLabelById(doc.id, 'smooth')
    isScrollBlocked.value = true
  }, 1)
}
function getThreshold(label: Element) {
  if (!topbarHeight.value) {
    const topbar = findSingle(document.body, '.layout-topbar')
    topbarHeight.value = topbar
      ? getHeight(topbar as HTMLElement)
      : 0
  }
  return topbarHeight.value + getHeight(label as HTMLElement) * 1.5
}
function scrollCurrentUrl() {
  const hash = window.location.hash.substring(1)
  const hasHash = isNotEmpty(hash)
  const id = hasHash
    ? hash
    : (props.docs[0] || {}).id
  activeId.value = id
  hasHash && setTimeout(() => {
    scrollToLabelById(id)
  }, 1)
}

onMounted(() => {
  scrollCurrentUrl()
  window.addEventListener('scroll', onScroll, {
    passive: true,
  })
  ad.value = ads.value[Math.floor(Math.random() * 5)]!
  /* this.ad = {
          lightImage: 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/store.images/discount/apr26/primestore-spring-2026-sm.jpg',
          darkImage: 'https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/store.images/discount/apr26/primestore-spring-2026-sm.jpg',
          title: 'Spring Sale',
          details: 'Spring Sale is here. 50% OFF everything at PrimeStore and PrimeBlocks.',
          href: 'https://primeui.store/'
      }; */
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <div class="doc-section-nav-container">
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

    <div v-if="ad" class="mt-8 px-4 py-6 rounded-lg border border-surface-200 dark:border-surface-800 bg-surface-0 dark:bg-surface-900 w-full">
      <img :src="ad.lightImage" class="w-full rounded-xl block dark:hidden mb-4">
      <img :src="ad.darkImage" class="w-full rounded-xl hidden dark:block mb-4">
      <div class="text-xl font-semibold flex flex-col gap-2 text-center">
        <span class="leading-none">{{ ad.title }}</span>
      </div>
      <div class="text-center text-sm mt-4">
        {{ ad.details }}
      </div>
      <span class="flex justify-center mt-4">
        <Button v-if="ad.href" as="a" label="Learn More" :href="ad.href" target="_blank" rel="noopener" rounded size="small" />
        <Button v-if="ad.to" v-slot="slotProps" as-child rounded size="small">
          <RouterLink :to="ad.to" :class="slotProps.class">Learn More</RouterLink>
        </Button>
      </span>
    </div>

    <div v-if="false" class="mt-8 p-4 rounded-lg border border-surface-200 dark:border-surface-800 bg-surface-0 dark:bg-surface-900 w-full">
      <img src="https://fqjltiegiezfetthbags.supabase.co/storage/v1/object/public/store.images/discount/dec25/showcase/primestore-endofyear-2025-sm.jpg" class="w-full rounded-lg" alt="November Sale 2025">
      <div v-if="false" class="text-xl font-semibold flex flex-col gap-2 text-center mt-4">
        <span class="leading-none">END OF YEAR SALE</span>
        <span class="leading-none text-primary">2025</span>
      </div>
      <div class="text-center text-sm mt-4">
        Apply coupon code <b>ENDOFYEAR25</b> at checkout to enjoy 25% off your order.
      </div>
      <span class="flex justify-center">
        <Button as="a" label="Buy Now" size="small" href="https://primeui.store" target="_blank" rel="noopener" class="mt-4 inline-flex" rounded />
      </span>
    </div>
  </div>
</template>
