<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ChevronUpIcon from '@diatonicvue/icons/chevronup'
import { getWindowScrollTop } from 'diatonicuix/utils/dom'
import { ZIndex } from 'diatonicuix/utils/zindex'
import Button from 'diatonicvue/button'
import ScrollTopStyle from 'diatonicvue/scrolltop/style'
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, provide, ref } from 'vue'

defineOptions({
  name: 'ScrollTop',
  inheritAttrs: false,
})

// Props verbatim from BaseScrollTop.vue (<script setup> has no props
// inheritance).
const props = defineProps({
  ...baseComponentProps,
  target: {
    type: String,
    default: 'window',
  },
  threshold: {
    type: Number,
    default: 400,
  },
  icon: {
    type: String,
    default: undefined,
  },
  behavior: {
    type: String,
    default: 'smooth',
  },
  buttonProps: {
    type: Object,
    default: () => {
      return { rounded: true }
    },
  },
})

// Mirrors the original's `data()`.
const visible = ref(false)

// The original's root-level custom options `scrollListener: null` /
// `container: null` — non-reactive instance properties; per-instance closure
// lets mirror them (BlockUI `mask` precedent). `container` is set by the
// `containerRef` function ref on the Button.
let scrollListener: (() => void) | null = null
let container: HTMLElement | null | undefined = null

// The original's methods read `this.$el` (the component's root DOM — with
// the <transition> root: the Button element when visible, a comment node
// when hidden). `getCurrentInstance().proxy.$el` is the exact same channel
// as Options API `this.$el` (same public-instance proxy, same mode-independent
// resolution).
const instance = getCurrentInstance()!

const base = useBaseComponent(props, {
  style: ScrollTopStyle,
})

const scrollTopAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.scrollTop : undefined)

function onClick() {
  const scrollElement = props.target === 'window'
    ? window
    : (instance.proxy!.$el as HTMLElement).parentElement!

  scrollElement.scroll({
    top: 0,
    behavior: props.behavior as ScrollBehavior,
  })
}

function checkVisibility(scrollY: number) {
  if (scrollY > props.threshold)
    visible.value = true
  else
    visible.value = false
}

function bindParentScrollListener() {
  scrollListener = () => {
    checkVisibility((instance.proxy!.$el as HTMLElement).parentElement!.scrollTop)
  }

  (instance.proxy!.$el as HTMLElement).parentElement!.addEventListener('scroll', scrollListener)
}

function bindDocumentScrollListener() {
  scrollListener = () => {
    checkVisibility(getWindowScrollTop())
  }

  window.addEventListener('scroll', scrollListener)
}

function unbindParentScrollListener() {
  if (scrollListener) {
    (instance.proxy!.$el as HTMLElement).parentElement!.removeEventListener('scroll', scrollListener)
    scrollListener = null
  }
}

function unbindDocumentScrollListener() {
  if (scrollListener) {
    window.removeEventListener('scroll', scrollListener)
    scrollListener = null
  }
}

function onEnter(el: Element) {
  ZIndex.set('overlay', el as HTMLElement, base.hostInstance.$diatonicvue.config.zIndex.overlay)
}

function onAfterLeave(el: Element) {
  ZIndex.clear(el as HTMLElement)
}

function containerRef(el: Element | ComponentPublicInstance | null) {
  // The ref receives the Button's public instance (converted: the facade —
  // its `$el` getter delegates to the component proxy, so `el.$el` is the
  // Button's root DOM exactly as the original's Options-API chain gave).
  container = el ? (el as ComponentPublicInstance).$el : undefined
}

onMounted(() => {
  if (props.target === 'window')
    bindDocumentScrollListener()
  else if (props.target === 'parent')
    bindParentScrollListener()
})

onBeforeUnmount(() => {
  if (props.target === 'window')
    unbindDocumentScrollListener()
  else if (props.target === 'parent')
    unbindParentScrollListener()

  if (container) {
    ZIndex.clear(container)
    // The original's `this.overlay = null` here — a dead assignment to a
    // property defined nowhere (nothing reads `overlay`) — dropped
    // (InlineMessage `timeout` precedent).
  }
})

// Provide $pcScrollTop and $parentInstance (mirroring BaseScrollTop's
// provide topology)
provide('$pcScrollTop', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <transition name="p-scrolltop" appear v-bind="base.ptm('transition')" @enter="onEnter" @after-leave="onAfterLeave">
    <Button v-if="visible" :ref="containerRef" :class="base.cx('root')" :aria-label="scrollTopAriaLabel" :unstyled="unstyled" v-bind="buttonProps" :pt="base.ptm('root')" @click="onClick">
      <template #icon="slotProps">
        <!-- NB: 'ChevronUpIcon' was registered in the original's components
             and used as a string in :is — passed as the setup binding
             (Accordion precedent); renders the identical component. -->
        <slot name="icon" :class="base.cx('icon')">
          <component :is="icon ? 'span' : ChevronUpIcon" :class="[base.cx('icon'), icon, slotProps.class]" v-bind="base.ptm('root').icon" data-pc-section="icon" />
        </slot>
      </template>
    </Button>
  </transition>
</template>
