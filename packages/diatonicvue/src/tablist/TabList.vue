<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ChevronLeftIcon from '@diatonicvue/icons/chevronleft'
import ChevronRightIcon from '@diatonicvue/icons/chevronright'
import { cn } from 'diatonicuix/utils'
import { findSingle, getHeight, getOffset, getOuterHeight, getOuterWidth, getWidth, isRTL } from 'diatonicuix/utils/dom'
import vRipple from 'diatonicvue/ripple'
import TabListStyle from 'diatonicvue/tablist/style'
import { computed, inject, onBeforeUnmount, onMounted, onUpdated, provide, ref, watch } from 'vue'

defineOptions({
  name: 'TabList',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseTabList.vue declares no props of its own (`props: {}`).
})

// The Tabs host ($pcTabs) — required inject, exactly like the original's
// `inject: ['$pcTabs']` (BaseTabView provides the key as `undefined` for
// backwards compatibility, but TabList is only used inside Tabs) — boundary
// cast per the required-direct-read house pattern (AccordionPanel:53). The
// read surface: $slots rides the facade target; d_value/isVertical are Tabs'
// exposed members; showNavigators/scrollable/tabindex are Tabs' props;
// orientation is the original's carry-over flag (never provided → the
// template's `|| 'horizontal'` fallback is the live path).
interface PcTabsShape {
  $slots: Record<string, unknown>
  d_value?: string | number | undefined
  showNavigators?: boolean
  scrollable?: boolean
  isVertical: () => boolean
  tabindex?: number
  orientation?: 'horizontal' | 'vertical'
}

const $pcTabs = inject<PcTabsShape | undefined>('$pcTabs') as PcTabsShape

// TabListStyle is a pure class map — no instance reads, no styleExposed.
const base = useBaseComponent(props, { style: TabListStyle })

// Provide $pcTabList and $parentInstance (mirroring BaseTabList's provide topology)
provide('$pcTabList', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// Mirrors the original's `data()` state.
const isPrevButtonEnabled = ref(false)
const isNextButtonEnabled = ref(true)

// String template refs (the original read `this.$refs.list` & co.).
const list = ref<HTMLElement | null>(null)
const prevButton = ref<HTMLElement | null>(null)
const content = ref<HTMLElement | null>(null)
const tabs = ref<HTMLElement | null>(null)
const inkbar = ref<HTMLElement | null>(null)
const nextButton = ref<HTMLElement | null>(null)

// Non-reactive instance fields from the original's custom options.
let resizeObserver: ResizeObserver | undefined
let inkBarObserver: ResizeObserver | undefined

const templates = computed(() => {
  return $pcTabs.$slots
})
const activeValue = computed(() => {
  return $pcTabs.d_value
})
const showNavigators = computed(() => {
  return $pcTabs.showNavigators
})
const prevButtonAriaLabel = computed(() => {
  // `$diatonicvue` channel: the facade bridges the test-env mocks
  // (globalProperties in prod, VTU global.mocks via the instance.proxy
  // fallback in tests) — same as the original's `this.$diatonicvue`.
  return base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.previous : undefined
})
const nextButtonAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.next : undefined
})
const dataP = computed(() => {
  return cn({
    scrollable: $pcTabs.scrollable,
  })
})

watch(showNavigators, (newValue) => {
  newValue
    ? bindResizeObserver()
    : unbindResizeObserver()
})

watch(activeValue, () => {
  updateInkBar()
  bindInkBarObserver()
}, { flush: 'post' })

onMounted(() => {
  setTimeout(() => {
    updateInkBar()
    bindInkBarObserver()
  }, 150)

  if (showNavigators.value) {
    updateButtonState()
    bindResizeObserver()
  }
})

onUpdated(() => {
  showNavigators.value && updateButtonState()
})

onBeforeUnmount(() => {
  unbindResizeObserver()
  unbindInkBarObserver()
})

function onScroll(event: Event) {
  showNavigators.value && updateButtonState()

  event.preventDefault()
}

function onPrevButtonClick() {
  const contentEl = content.value!
  const buttonWidths = getVisibleButtonWidths()
  const width = getWidth(contentEl) - buttonWidths
  const currentScrollLeft = Math.abs(contentEl.scrollLeft)
  const scrollStep = width * 0.8
  const targetScrollLeft = currentScrollLeft - scrollStep
  const scrollLeft = Math.max(targetScrollLeft, 0)

  contentEl.scrollLeft = isRTL(contentEl)
    ? -1 * scrollLeft
    : scrollLeft
}

function onNextButtonClick() {
  const contentEl = content.value!
  const buttonWidths = getVisibleButtonWidths()
  const width = getWidth(contentEl) - buttonWidths
  const currentScrollLeft = Math.abs(contentEl.scrollLeft)
  const scrollStep = width * 0.8
  const targetScrollLeft = currentScrollLeft + scrollStep
  const maxScrollLeft = contentEl.scrollWidth - width
  const scrollLeft = Math.min(targetScrollLeft, maxScrollLeft)

  contentEl.scrollLeft = isRTL(contentEl)
    ? -1 * scrollLeft
    : scrollLeft
}

function bindResizeObserver() {
  resizeObserver = new ResizeObserver(() => updateButtonState())
  resizeObserver.observe(list.value!)
}

function unbindResizeObserver() {
  resizeObserver?.unobserve(list.value!)
  resizeObserver = undefined
}

function bindInkBarObserver() {
  unbindInkBarObserver()

  const activeTab = findSingle(content.value!, '[data-pc-name="tab"][data-p-active="true"]')

  if (activeTab) {
    inkBarObserver = new ResizeObserver(() => updateInkBar())
    inkBarObserver.observe(activeTab)
  }
}

function unbindInkBarObserver() {
  inkBarObserver?.disconnect()
  inkBarObserver = undefined
}

function updateInkBar() {
  if (!inkbar.value) {
    return
  }

  const activeTab = findSingle(content.value!, '[data-pc-name="tab"][data-p-active="true"]')

  if ($pcTabs.isVertical()) {
    inkbar.value.style.height = `${getOuterHeight(activeTab as HTMLElement)}px`
    inkbar.value.style.top = `${(getOffset(activeTab).top as number) - (getOffset(tabs.value).top as number)}px`
  }
  else {
    inkbar.value.style.width = `${getOuterWidth(activeTab)}px`
    inkbar.value.style.left = `${(getOffset(activeTab).left as number) - (getOffset(tabs.value).left as number)}px`
  }
}

function updateButtonState() {
  const { scrollTop, scrollWidth, scrollHeight, offsetWidth, offsetHeight } = content.value!
  const scrollLeft = Math.abs(content.value!.scrollLeft)
  const [width, height] = [
    getWidth(content.value!),
    getHeight(content.value!),
  ]

  if ($pcTabs.isVertical()) {
    isPrevButtonEnabled.value = scrollTop !== 0
    isNextButtonEnabled.value = list.value!.offsetHeight >= offsetHeight && parseInt(String(scrollTop)) !== scrollHeight - height
  }
  else {
    isPrevButtonEnabled.value = scrollLeft !== 0
    isNextButtonEnabled.value = list.value!.offsetWidth >= offsetWidth && parseInt(String(scrollLeft)) !== scrollWidth - width
  }
}

function getVisibleButtonWidths() {
  let width = 0

  if (showNavigators.value) {
    width = (prevButton.value?.offsetWidth || 0) + (nextButton.value?.offsetWidth || 0)
  }

  return width
}
</script>

<template>
  <div ref="list" :class="base.cx('root')" :data-p="dataP" v-bind="base.ptmi('root')">
    <button
      v-if="showNavigators && isPrevButtonEnabled"
      ref="prevButton"
      v-ripple
      type="button"
      :class="base.cx('prevButton')"
      :aria-label="prevButtonAriaLabel"
      :tabindex="$pcTabs.tabindex"
      v-bind="base.ptm('prevButton')"
      data-pc-group-section="navigator"
      @click="onPrevButtonClick"
    >
      <component :is="templates.previcon || ChevronLeftIcon" aria-hidden="true" v-bind="base.ptm('prevIcon')" />
    </button>
    <div ref="content" :class="base.cx('content')" :data-p="dataP" v-bind="base.ptm('content')" @scroll="onScroll">
      <div ref="tabs" :class="base.cx('tabList')" role="tablist" :aria-orientation="$pcTabs.orientation || 'horizontal'" v-bind="base.ptm('tabList')">
        <slot />
        <span ref="inkbar" :class="base.cx('activeBar')" role="presentation" aria-hidden="true" v-bind="base.ptm('activeBar')" />
      </div>
    </div>
    <button
      v-if="showNavigators && isNextButtonEnabled"
      ref="nextButton"
      v-ripple
      type="button"
      :class="base.cx('nextButton')"
      :aria-label="nextButtonAriaLabel"
      :tabindex="$pcTabs.tabindex"
      v-bind="base.ptm('nextButton')"
      data-pc-group-section="navigator"
      @click="onNextButtonClick"
    >
      <component :is="templates.nexticon || ChevronRightIcon" aria-hidden="true" v-bind="base.ptm('nextIcon')" />
    </button>
  </div>
</template>
