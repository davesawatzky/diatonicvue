<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import TimesIcon from '@primevue/icons/times'
import vRipple from 'primevue/ripple'
import { computed, onBeforeUnmount, onUpdated, reactive, useAttrs, watch } from 'vue'
import GalleriaItem from './GalleriaItem.vue'
import GalleriaThumbnails from './GalleriaThumbnails.vue'

// NB: the template's `:is` closeicon fallback binds the imported TimesIcon
// instead of the original's string name — string `:is` names do not resolve
// against <script setup> bindings at runtime (resolveDynamicComponent →
// resolveAsset checks registrations, not setup scope).

defineOptions({
  name: 'GalleriaContent',
  // hostName: the original declares `hostName: 'Galleria'` on itself — the
  // component has no own style, so the host walk resolves Galleria's facade
  // (and its GalleriaStyle) through the `$parentInstance` chain.
  hostName: 'Galleria',
  inheritAttrs: false,
})

// Props: the original extends BaseComponent only — every Galleria prop
// arrives through `v-bind="$props"` and lands in $attrs (inheritAttrs:false).
const props = defineProps({
  ...baseComponentProps,
})

const emit = defineEmits(['activeitem-change', 'mask-hide'])

// NB: the original's root-level `interval: null` custom option was dead
// (Vue never proxies unknown options — first read was `undefined`, verified
// empirically) → closure let without initializer.
let interval: any

// The original reads every Galleria prop through `this.$attrs` (only
// BaseComponent's props are declared). useAttrs() is the reactive equivalent.
const attrs = useAttrs() as any

// Mirrors the original's `data()` state; backs the `$params.state`/`$data`
// channel. NB: the initializers read $attrs at setup time exactly like the
// original's `data()`.
const state = reactive({
  activeIndex: attrs.activeIndex,
  numVisible: attrs.numVisible,
  slideShowActive: false,
})

// Facade-read surface for GalleriaStyle's root callback (called through this
// component's `cx('root')`): `instance.$attrs.*` resolves via the facade's
// tracked-$attrs getter; `getPositionClass` needs the exposed channel.
// Filled after the definition (TabView precedent).
const exposed: Record<string, any> = {}

const base = useBaseComponent(props, { exposed, state })

const { $id } = base

const closeAriaLabel = computed(() => {
  return (base.hostInstance as any).$primevue.config.locale.aria ? (base.hostInstance as any).$primevue.config.locale.aria.close : undefined
})

watch(() => attrs.value, (newVal: any) => {
  if (newVal && newVal.length < state.numVisible) {
    state.numVisible = newVal.length
  }
})

watch(() => attrs.activeIndex, (newVal: any) => {
  state.activeIndex = newVal
})

watch(() => attrs.numVisible, (newVal: any) => {
  state.numVisible = newVal
})

watch(() => attrs.autoPlay, (newVal: any) => {
  newVal
    ? startSlideShow()
    : stopSlideShow()
})

onUpdated(() => {
  emit('activeitem-change', state.activeIndex)
})

onBeforeUnmount(() => {
  if (state.slideShowActive) {
    stopSlideShow()
  }
})

function getPTOptions(key: string) {
  return base.ptm(key, {
    props: {
      ...attrs,
      pt: props.pt,
      unstyled: props.unstyled,
    },
  })
}

// NB: dead in the original (no caller — `slideShowActive` is read directly
// everywhere); kept for API parity.
function isAutoPlayActive() {
  return state.slideShowActive
}

function startSlideShow() {
  interval = setInterval(() => {
    const activeIndex = attrs.circular && attrs.value.length - 1 === state.activeIndex
      ? 0
      : state.activeIndex + 1

    state.activeIndex = activeIndex
  }, attrs.transitionInterval)

  state.slideShowActive = true
}

function stopSlideShow() {
  if (interval) {
    clearInterval(interval)
  }

  state.slideShowActive = false
}

function getPositionClass(preClassName: string, position: string) {
  const positions = ['top', 'left', 'bottom', 'right']
  const pos = positions.find(item => item === position)

  return pos
    ? `${preClassName}-${pos}`
    : ''
}

function isVertical() {
  return attrs.thumbnailsPosition === 'left' || attrs.thumbnailsPosition === 'right'
}

Object.assign(exposed, { getPositionClass })
</script>

<template>
  <div
    v-if="attrs.value && attrs.value.length > 0"
    :id="$id"
    role="region"
    :class="[base.cx('root'), attrs.containerClass]"
    :style="attrs.containerStyle"
    :aria-label="attrs.ariaLabel"
    :aria-roledescription="attrs.ariaRoledescription"
    v-bind="{ ...attrs.containerProps, ...getPTOptions('root') }"
  >
    <button v-if="attrs.fullScreen" v-ripple autofocus type="button" :class="base.cx('closeButton')" :aria-label="closeAriaLabel" v-bind="getPTOptions('closeButton')" @click="$emit('mask-hide')">
      <component :is="attrs.templates.closeicon || TimesIcon" :class="base.cx('closeIcon')" v-bind="getPTOptions('closeIcon')" />
    </button>
    <div v-if="attrs.templates && attrs.templates.header" :class="base.cx('header')" v-bind="getPTOptions('header')">
      <component :is="attrs.templates.header" />
    </div>
    <div :class="base.cx('content')" :aria-live="attrs.autoPlay ? 'polite' : 'off'" v-bind="getPTOptions('content')">
      <GalleriaItem
        :id="$id"
        v-model:active-index="state.activeIndex"
        v-model:slide-show-active="state.slideShowActive"
        :value="attrs.value"
        :circular="attrs.circular"
        :templates="attrs.templates"
        :show-indicators="attrs.showIndicators"
        :change-item-on-indicator-hover="attrs.changeItemOnIndicatorHover"
        :show-item-navigators="attrs.showItemNavigators"
        :auto-play="attrs.autoPlay"
        :pt="pt"
        :unstyled="unstyled"
        @start-slideshow="startSlideShow"
        @stop-slideshow="stopSlideShow"
      />

      <GalleriaThumbnails
        v-if="attrs.showThumbnails"
        v-model:active-index="state.activeIndex"
        v-model:slide-show-active="state.slideShowActive"
        :container-id="$id"
        :value="attrs.value"
        :templates="attrs.templates"
        :num-visible="state.numVisible"
        :responsive-options="attrs.responsiveOptions"
        :circular="attrs.circular"
        :is-vertical="isVertical()"
        :content-height="attrs.verticalThumbnailViewPortHeight"
        :show-thumbnail-navigators="attrs.showThumbnailNavigators"
        :prev-button-props="attrs.prevButtonProps"
        :next-button-props="attrs.nextButtonProps"
        :pt="pt"
        :unstyled="unstyled"
        @stop-slideshow="stopSlideShow"
      />
    </div>
    <div v-if="attrs.templates && attrs.templates.footer" :class="base.cx('footer')" v-bind="getPTOptions('footer')">
      <component :is="attrs.templates.footer" />
    </div>
  </div>
</template>
