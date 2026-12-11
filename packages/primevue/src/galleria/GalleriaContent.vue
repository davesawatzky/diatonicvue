<script>
import BaseComponent from '@primevue/core/basecomponent'
import TimesIcon from '@primevue/icons/times'
import Ripple from 'primevue/ripple'
import GalleriaItem from './GalleriaItem.vue'
import GalleriaThumbnails from './GalleriaThumbnails.vue'

export default {
  name: 'GalleriaContent',
  hostName: 'Galleria',
  components: {
    GalleriaItem,
    GalleriaThumbnails,
    TimesIcon,
  },
  directives: {
    ripple: Ripple,
  },
  extends: BaseComponent,
  inheritAttrs: false,
  interval: null,
  emits: ['activeitem-change', 'mask-hide'],
  data() {
    return {
      activeIndex: this.$attrs.activeIndex,
      numVisible: this.$attrs.numVisible,
      slideShowActive: false,
    }
  },
  computed: {
    closeAriaLabel() {
      return this.$primevue.config.locale.aria ? this.$primevue.config.locale.aria.close : undefined
    },
  },
  watch: {
    '$attrs.value': function (newVal) {
      if (newVal && newVal.length < this.numVisible) {
        this.numVisible = newVal.length
      }
    },
    '$attrs.activeIndex': function (newVal) {
      this.activeIndex = newVal
    },
    '$attrs.numVisible': function (newVal) {
      this.numVisible = newVal
    },
    '$attrs.autoPlay': function (newVal) {
      newVal
        ? this.startSlideShow()
        : this.stopSlideShow()
    },
  },
  updated() {
    this.$emit('activeitem-change', this.activeIndex)
  },
  beforeUnmount() {
    if (this.slideShowActive) {
      this.stopSlideShow()
    }
  },
  methods: {
    getPTOptions(key) {
      return this.ptm(key, {
        props: {
          ...this.$attrs,
          pt: this.pt,
          unstyled: this.unstyled,
        },
      })
    },
    isAutoPlayActive() {
      return this.slideShowActive
    },
    startSlideShow() {
      this.interval = setInterval(() => {
        const activeIndex = this.$attrs.circular && this.$attrs.value.length - 1 === this.activeIndex
          ? 0
          : this.activeIndex + 1

        this.activeIndex = activeIndex
      }, this.$attrs.transitionInterval)

      this.slideShowActive = true
    },
    stopSlideShow() {
      if (this.interval) {
        clearInterval(this.interval)
      }

      this.slideShowActive = false
    },
    getPositionClass(preClassName, position) {
      const positions = ['top', 'left', 'bottom', 'right']
      const pos = positions.find(item => item === position)

      return pos
        ? `${preClassName}-${pos}`
        : ''
    },
    isVertical() {
      return this.$attrs.thumbnailsPosition === 'left' || this.$attrs.thumbnailsPosition === 'right'
    },
  },
}
</script>

<template>
  <div
    v-if="$attrs.value && $attrs.value.length > 0"
    :id="$id"
    role="region"
    :class="[cx('root'), $attrs.containerClass]"
    :style="$attrs.containerStyle"
    :aria-label="$attrs.ariaLabel"
    :aria-roledescription="$attrs.ariaRoledescription"
    v-bind="{ ...$attrs.containerProps, ...getPTOptions('root') }"
  >
    <button v-if="$attrs.fullScreen" v-ripple autofocus type="button" :class="cx('closeButton')" :aria-label="closeAriaLabel" v-bind="getPTOptions('closeButton')" @click="$emit('mask-hide')">
      <component :is="$attrs.templates.closeicon || 'TimesIcon'" :class="cx('closeIcon')" v-bind="getPTOptions('closeIcon')" />
    </button>
    <div v-if="$attrs.templates && $attrs.templates.header" :class="cx('header')" v-bind="getPTOptions('header')">
      <component :is="$attrs.templates.header" />
    </div>
    <div :class="cx('content')" :aria-live="$attrs.autoPlay ? 'polite' : 'off'" v-bind="getPTOptions('content')">
      <GalleriaItem
        :id="$id"
        v-model:active-index="activeIndex"
        v-model:slide-show-active="slideShowActive"
        :value="$attrs.value"
        :circular="$attrs.circular"
        :templates="$attrs.templates"
        :show-indicators="$attrs.showIndicators"
        :change-item-on-indicator-hover="$attrs.changeItemOnIndicatorHover"
        :show-item-navigators="$attrs.showItemNavigators"
        :auto-play="$attrs.autoPlay"
        :pt="pt"
        :unstyled="unstyled"
        @start-slideshow="startSlideShow"
        @stop-slideshow="stopSlideShow"
      />

      <GalleriaThumbnails
        v-if="$attrs.showThumbnails"
        v-model:active-index="activeIndex"
        v-model:slide-show-active="slideShowActive"
        :container-id="$id"
        :value="$attrs.value"
        :templates="$attrs.templates"
        :num-visible="numVisible"
        :responsive-options="$attrs.responsiveOptions"
        :circular="$attrs.circular"
        :is-vertical="isVertical()"
        :content-height="$attrs.verticalThumbnailViewPortHeight"
        :show-thumbnail-navigators="$attrs.showThumbnailNavigators"
        :prev-button-props="$attrs.prevButtonProps"
        :next-button-props="$attrs.nextButtonProps"
        :pt="pt"
        :unstyled="unstyled"
        @stop-slideshow="stopSlideShow"
      />
    </div>
    <div v-if="$attrs.templates && $attrs.templates.footer" :class="cx('footer')" v-bind="getPTOptions('footer')">
      <component :is="$attrs.templates.footer" />
    </div>
  </div>
</template>
