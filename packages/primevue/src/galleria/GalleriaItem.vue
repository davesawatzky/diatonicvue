<script setup lang="ts">
import { find, findSingle, getAttribute } from '@primeuix/utils/dom'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import ChevronLeftIcon from '@primevue/icons/chevronleft'
import ChevronRightIcon from '@primevue/icons/chevronright'
import vRipple from 'primevue/ripple'
import { computed, onMounted, ref } from 'vue'

// NB: the template's `:is` icon fallbacks bind the imported components
// (ChevronLeftIcon/ChevronRightIcon) instead of the original's string names —
// string `:is` names do not resolve against <script setup> bindings at runtime
// (resolveDynamicComponent → resolveAsset checks registrations, not setup scope).

defineOptions({
  name: 'GalleriaItem',
  // hostName: the original declares `hostName: 'Galleria'` on itself — the
  // component has no own style, so the host walk resolves Galleria's facade
  // (and its GalleriaStyle) through the `$parentInstance` chain.
  hostName: 'Galleria',
})

// Props verbatim from the original (extends BaseComponent → baseComponentProps).
const props = defineProps({
  ...baseComponentProps,
  circular: {
    type: Boolean,
    default: false,
  },
  activeIndex: {
    type: Number,
    default: 0,
  },
  value: {
    type: Array,
    default: null,
  },
  showItemNavigators: {
    type: Boolean,
    default: true,
  },
  showIndicators: {
    type: Boolean,
    default: true,
  },
  slideShowActive: {
    type: Boolean,
    default: true,
  },
  changeItemOnIndicatorHover: {
    type: Boolean,
    default: true,
  },
  autoPlay: {
    type: Boolean,
    default: false,
  },
  templates: {
    type: null,
    default: null,
  },
  id: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['start-slideshow', 'stop-slideshow', 'update:activeIndex'])

// Template ref for the indicator <ul> (the original read `this.$refs.indicatorContent`).
const indicatorContent = ref<any>(null)

// Facade-read surface for GalleriaStyle's prevButton/nextButton/indicator
// callbacks (called through this component's `ptm`): the computeds stay live
// through the facade's unref-on-read. Filled after the definitions
// (TabView precedent).
const exposed: Record<string, any> = {}

const base = useBaseComponent(props, { exposed })

const activeItem = computed(() => {
  return (props.value as any[])[props.activeIndex]
})

const ariaSlideLabel = computed(() => {
  return (base.hostInstance as any).$primevue.config.locale.aria ? (base.hostInstance as any).$primevue.config.locale.aria.slide : undefined
})

const isNavBackwardDisabled = computed(() => {
  return !props.circular && props.activeIndex === 0
})

const isNavForwardDisabled = computed(() => {
  return !props.circular && props.activeIndex === (props.value as any[]).length - 1
})

onMounted(() => {
  if (props.autoPlay) {
    emit('start-slideshow')
  }
})

function getIndicatorPTOptions(index: number) {
  return {
    context: {
      highlighted: props.activeIndex === index,
    },
  }
}

function next() {
  const nextItemIndex = props.activeIndex + 1
  const activeIndex = props.circular && (props.value as any[]).length - 1 === props.activeIndex
    ? 0
    : nextItemIndex

  emit('update:activeIndex', activeIndex)
}

function prev() {
  const prevItemIndex = props.activeIndex !== 0
    ? props.activeIndex - 1
    : 0
  const activeIndex = props.circular && props.activeIndex === 0
    ? (props.value as any[]).length - 1
    : prevItemIndex

  emit('update:activeIndex', activeIndex)
}

// NB: original quirk kept verbatim — `this.stopSlideShow` is a self-reference
// (always truthy), so the condition reduces to `slideShowActive && true`.
function stopSlideShow() {
  if (props.slideShowActive && !!stopSlideShow) {
    emit('stop-slideshow')
  }
}

function navBackward(e: any) {
  stopSlideShow()
  prev()

  if (e && e.cancelable) {
    e.preventDefault()
  }
}

function navForward(e: any) {
  stopSlideShow()
  next()

  if (e && e.cancelable) {
    e.preventDefault()
  }
}

function onIndicatorClick(index: number) {
  stopSlideShow()
  emit('update:activeIndex', index)
}

function onIndicatorMouseEnter(index: number) {
  if (props.changeItemOnIndicatorHover) {
    stopSlideShow()

    emit('update:activeIndex', index)
  }
}

function onIndicatorKeyDown(event: any, index: number) {
  switch (event.code) {
    case 'Enter':
    case 'NumpadEnter':
    case 'Space':
      stopSlideShow()

      emit('update:activeIndex', index)
      event.preventDefault()
      break

    case 'ArrowRight':
      onRightKey()
      break

    case 'ArrowLeft':
      onLeftKey()
      break

    case 'Home':
      onHomeKey()
      event.preventDefault()
      break

    case 'End':
      onEndKey()
      event.preventDefault()
      break

    case 'Tab':
      onTabKey()
      break

    case 'ArrowDown':
    case 'ArrowUp':
    case 'PageUp':
    case 'PageDown':
      event.preventDefault()
      break

    default:
      break
  }
}

function onRightKey() {
  const indicators = [
    ...find(indicatorContent.value, '[data-pc-section="indicator"]'),
  ]
  const activeIndex = findFocusedIndicatorIndex()

  changedFocusedIndicator(activeIndex, activeIndex + 1 === indicators.length
    ? indicators.length - 1
    : activeIndex + 1)
}

function onLeftKey() {
  const activeIndex = findFocusedIndicatorIndex()

  changedFocusedIndicator(activeIndex, activeIndex - 1 <= 0
    ? 0
    : activeIndex - 1)
}

function onHomeKey() {
  const activeIndex = findFocusedIndicatorIndex()

  changedFocusedIndicator(activeIndex, 0)
}

function onEndKey() {
  const indicators = [
    ...find(indicatorContent.value, '[data-pc-section="indicator"]'),
  ]
  const activeIndex = findFocusedIndicatorIndex()

  changedFocusedIndicator(activeIndex, indicators.length - 1)
}

function onTabKey() {
  const indicators = [
    ...find(indicatorContent.value, '[data-pc-section="indicator"]'),
  ]
  const highlightedIndex = indicators.findIndex(ind => getAttribute(ind, 'data-p-active') === true)

  const activeIndicator = findSingle(indicatorContent.value, '[data-pc-section="indicator"] > [tabindex="0"]')
  const activeIndex = indicators.findIndex(ind => ind === activeIndicator!.parentElement)

  const activeCell = indicators[activeIndex].children[0] as HTMLElement
  const highlightedCell = indicators[highlightedIndex].children[0] as HTMLElement
  activeCell.tabIndex = -1
  highlightedCell.tabIndex = 0
}

function findFocusedIndicatorIndex() {
  const indicators = [
    ...find(indicatorContent.value, '[data-pc-section="indicator"]'),
  ]
  const activeIndicator = findSingle(indicatorContent.value, '[data-pc-section="indicator"] > [tabindex="0"]')

  return indicators.findIndex(ind => ind === activeIndicator!.parentElement)
}

function changedFocusedIndicator(prevInd: number, nextInd: number) {
  const indicators = [
    ...find(indicatorContent.value, '[data-pc-section="indicator"]'),
  ]

  const prevCell = indicators[prevInd].children[0] as HTMLElement
  const nextCell = indicators[nextInd].children[0] as HTMLElement

  prevCell.tabIndex = -1
  nextCell.tabIndex = 0
  nextCell.focus()
}

function isIndicatorItemActive(index: number) {
  return props.activeIndex === index
}

function ariaSlideNumber(value: number) {
  return (base.hostInstance as any).$primevue.config.locale.aria
    ? (base.hostInstance as any).$primevue.config.locale.aria.slideNumber.replace(/\{slideNumber\}/g, value)
    : undefined
}

function ariaPageLabel(value: number) {
  return (base.hostInstance as any).$primevue.config.locale.aria
    ? (base.hostInstance as any).$primevue.config.locale.aria.pageLabel.replace(/\{page\}/g, value)
    : undefined
}

Object.assign(exposed, {
  isNavBackwardDisabled,
  isNavForwardDisabled,
  isIndicatorItemActive,
})
</script>

<template>
  <div :class="base.cx('itemsContainer')" v-bind="base.ptm('itemsContainer')">
    <div :class="base.cx('items')" v-bind="base.ptm('items')">
      <button v-if="showItemNavigators" v-ripple type="button" :class="base.cx('prevButton')" :disabled="isNavBackwardDisabled" v-bind="base.ptm('prevButton')" data-pc-group-section="itemnavigator" @click="navBackward($event)">
        <component :is="templates.previousitemicon || ChevronLeftIcon" :class="base.cx('prevIcon')" v-bind="base.ptm('prevIcon')" />
      </button>
      <div :id="`${id}_item_${activeIndex}`" :class="base.cx('item')" role="group" :aria-label="ariaSlideNumber(activeIndex + 1)" :aria-roledescription="ariaSlideLabel" v-bind="base.ptm('item')">
        <component :is="templates.item" v-if="templates.item" :item="activeItem" />
      </div>
      <button v-if="showItemNavigators" v-ripple type="button" :class="base.cx('nextButton')" :disabled="isNavForwardDisabled" v-bind="base.ptm('nextButton')" data-pc-group-section="itemnavigator" @click="navForward($event)">
        <component :is="templates.nextitemicon || ChevronRightIcon" :class="base.cx('nextIcon')" v-bind="base.ptm('nextIcon')" />
      </button>
      <div v-if="templates.caption" :class="base.cx('caption')" v-bind="base.ptm('caption')">
        <component :is="templates.caption" v-if="templates.caption" :item="activeItem" />
      </div>
    </div>
    <ul v-if="showIndicators" ref="indicatorContent" :class="base.cx('indicatorList')" v-bind="base.ptm('indicatorList')">
      <li
        v-for="(item, index) of value"
        :key="`p-galleria-indicator-${index}`"
        :class="base.cx('indicator', { index })"
        :aria-label="ariaPageLabel(index + 1)"
        :aria-selected="activeIndex === index"
        :aria-controls="`${id}_item_${index}`"
        v-bind="base.ptm('indicator', getIndicatorPTOptions(index))"
        :data-p-active="isIndicatorItemActive(index)"
        @click="onIndicatorClick(index)"
        @mouseenter="onIndicatorMouseEnter(index)"
        @keydown="onIndicatorKeyDown($event, index)"
      >
        <button v-if="!templates.indicator" type="button" :tabindex="activeIndex === index ? '0' : '-1'" :class="base.cx('indicatorButton')" v-bind="base.ptm('indicatorButton', getIndicatorPTOptions(index))" />
        <component :is="templates.indicator" v-if="templates.indicator" :index="index" :active-index="activeIndex" :tabindex="activeIndex === index ? '0' : '-1'" />
      </li>
    </ul>
  </div>
</template>
