<script setup lang="ts">
import type { CarouselResponsiveOptions } from './Carousel'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import ChevronLeftIcon from '@diatonicvue/icons/chevronleft'
import ChevronRightIcon from '@diatonicvue/icons/chevronright'
import ChevronUpIcon from '@diatonicvue/icons/chevronup'
import { addClass, find, findSingle, getAttribute, removeClass, setAttribute } from 'diatonicuix/utils/dom'
import { localeComparator, sort } from 'diatonicuix/utils/object'
import Button from 'diatonicvue/button'
import CarouselStyle from 'diatonicvue/carousel/style'
import { computed, onBeforeUnmount, onMounted, onUpdated, provide, ref, watch } from 'vue'

// NB: the original registered the `ripple` directive but the template never
// uses v-ripple — dead registered-but-unused import, deleted.

defineOptions({
  name: 'Carousel',
  inheritAttrs: false,
})

// Props verbatim from BaseCarousel.vue (<script setup> has no props
// inheritance; `value: null` is an untyped-prop mirror, the constructor
// shorthands are verbatim).
const props = defineProps({
  ...baseComponentProps,
  value: null,
  page: {
    type: Number,
    default: 0,
  },
  numVisible: {
    type: Number,
    default: 1,
  },
  numScroll: {
    type: Number,
    default: 1,
  },
  responsiveOptions: Array,
  orientation: {
    type: String,
    default: 'horizontal',
  },
  verticalViewPortHeight: {
    type: String,
    default: '300px',
  },
  contentClass: String,
  containerClass: String,
  indicatorsContentClass: String,
  circular: {
    type: Boolean,
    default: false,
  },
  autoplayInterval: {
    type: Number,
    default: 0,
  },
  showNavigators: {
    type: Boolean,
    default: true,
  },
  showIndicators: {
    type: Boolean,
    default: true,
  },
  prevButtonProps: {
    type: Object,
    default: () => {
      return { severity: 'secondary', text: true, rounded: true }
    },
  },
  nextButtonProps: {
    type: Object,
    default: () => {
      return { severity: 'secondary', text: true, rounded: true }
    },
  },
})

const emit = defineEmits(['update:page'])

// The original's root-level custom option `isRemainingItemsAdded: false` and
// the undeclared instance properties it writes (`startPos` in onTouchStart,
// `documentResizeListener` in bind/unbindDocumentListeners, `interval` in
// start/stopAutoplay, `carouselStyle` in createStyle) — non-reactive;
// per-instance closure lets mirror them (DeferredContent precedent).
let isRemainingItemsAdded = false
let startPos: { x: number, y: number } | undefined
let documentResizeListener: (() => void) | null = null
let interval: ReturnType<typeof setInterval> | null = null
let carouselStyle: HTMLStyleElement | null = null

// Mirrors the original's `data()`.
const remainingItems = ref(0)
const d_numVisible = ref(props.numVisible)
const d_numScroll = ref(props.numScroll)
const d_oldNumScroll = ref(0)
const d_oldNumVisible = ref(0)
const d_oldValue = ref<unknown[] | null>(null)
const d_page = ref(props.page)
const totalShiftedItems = ref(props.page * props.numScroll * -1)
const allowAutoplay = ref(!!props.autoplayInterval)
const d_circular = ref(props.circular || (props as { allowAutoplay?: boolean }).allowAutoplay)
const swipeThreshold = ref(20)

// Template refs for the original's `this.$refs.itemsContainer` /
// `.indicatorContent`.
const itemsContainer = ref<HTMLElement | null>(null)
const indicatorContent = ref<HTMLElement | null>(null)

const totalIndicators = computed(() => {
  return props.value
    ? Math.max(Math.ceil((props.value.length - d_numVisible.value) / d_numScroll.value) + 1, 0)
    : 0
})

// Style-read members (CarouselStyle reads instance.backwardIsDisabled /
// forwardIsDisabled / d_page / isVertical() / firstIndex() / lastIndex()) —
// the computeds/refs declared BEFORE useBaseComponent (TDZ, ProgressBar
// precedent); isVertical/firstIndex/lastIndex are hoisted function
// declarations.
const backwardIsDisabled = computed(() => props.value && (!props.circular || props.value.length < d_numVisible.value) && d_page.value === 0)

const forwardIsDisabled = computed(() => props.value && (!props.circular || props.value.length < d_numVisible.value) && (d_page.value === totalIndicators.value - 1 || totalIndicators.value === 0))

const empty = computed(() => !props.value || props.value.length === 0)

const base = useBaseComponent(props, {
  style: CarouselStyle,
  exposed: {
    isVertical,
    backwardIsDisabled,
    firstIndex,
    lastIndex,
    forwardIsDisabled,
    d_page,
  },
})

const ariaSlideLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.slide : undefined)

const ariaPrevButtonLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.prevPageLabel : undefined)

const ariaNextButtonLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.nextPageLabel : undefined)

const emptyMessageText = computed(() => base.hostInstance.$diatonicvue.config?.locale?.emptyMessage || '')

watch(() => props.page, (newValue) => {
  if (newValue > d_page.value) {
    navForward({}, newValue)
  }
  else if (newValue < d_page.value) {
    navBackward({}, newValue)
  }

  d_page.value = newValue
})

watch(() => props.circular, (newValue) => {
  d_circular.value = newValue
})

watch(() => props.numVisible, (newValue, oldValue) => {
  d_numVisible.value = newValue
  d_oldNumVisible.value = oldValue
})

watch(() => props.numScroll, (newValue, oldValue) => {
  d_oldNumScroll.value = oldValue
  d_numScroll.value = newValue
})

watch(() => props.value, (oldValue) => {
  d_oldValue.value = oldValue
})

function getIndicatorPTOptions(key: string, index: number) {
  return base.ptm(key, {
    context: {
      highlighted: index === d_page.value,
    },
  })
}

function getItemPTOptions(key: string, index: number) {
  return base.ptm(key, {
    context: {
      index,
      active: firstIndex() <= index && lastIndex() >= index,
      start: firstIndex() === index,
      end: lastIndex() === index,
    },
  })
}

function step(dir: number, page: number | undefined) {
  let _totalShiftedItems = totalShiftedItems.value
  const isCircular = isCircularFn()

  if (page != null) {
    _totalShiftedItems = d_numScroll.value * page * -1

    if (isCircular) {
      _totalShiftedItems -= d_numVisible.value
    }

    isRemainingItemsAdded = false
  }
  else {
    _totalShiftedItems += d_numScroll.value * dir

    if (isRemainingItemsAdded) {
      _totalShiftedItems += remainingItems.value - d_numScroll.value * dir
      isRemainingItemsAdded = false
    }

    const originalShiftedItems = isCircular
      ? _totalShiftedItems + d_numVisible.value
      : _totalShiftedItems

    page = Math.abs(Math.floor(originalShiftedItems / d_numScroll.value))
  }

  if (isCircular && d_page.value === totalIndicators.value - 1 && dir === -1) {
    _totalShiftedItems = -1 * (props.value.length + d_numVisible.value)
    page = 0
  }
  else if (isCircular && d_page.value === 0 && dir === 1) {
    _totalShiftedItems = 0
    page = totalIndicators.value - 1
  }
  else if (page === totalIndicators.value - 1 && remainingItems.value > 0) {
    _totalShiftedItems += remainingItems.value * -1 - d_numScroll.value * dir
    isRemainingItemsAdded = true
  }

  if (itemsContainer.value) {
    !base.isUnstyled.value && removeClass(itemsContainer.value, 'p-items-hidden')
    itemsContainer.value.style.transform = isVertical()
      ? `translate3d(0, ${_totalShiftedItems * (100 / d_numVisible.value)}%, 0)`
      : `translate3d(${_totalShiftedItems * (100 / d_numVisible.value)}%, 0, 0)`
    itemsContainer.value.style.transition = 'transform 500ms ease 0s'
  }

  totalShiftedItems.value = _totalShiftedItems

  emit('update:page', page)
  d_page.value = page
}

function calculatePosition() {
  if (itemsContainer.value && props.responsiveOptions) {
    const windowWidth = window.innerWidth
    let matchedResponsiveOptionsData: Pick<CarouselResponsiveOptions, 'numVisible' | 'numScroll'> = {
      numVisible: props.numVisible,
      numScroll: props.numScroll,
    }

    for (let i = 0; i < (props.responsiveOptions as CarouselResponsiveOptions[]).length; i++) {
      const res = (props.responsiveOptions as CarouselResponsiveOptions[])[i]

      if (parseInt(res.breakpoint, 10) >= windowWidth) {
        matchedResponsiveOptionsData = res
      }
    }

    if (d_numScroll.value !== matchedResponsiveOptionsData.numScroll) {
      let page = d_page.value

      page = parseInt(String((page * d_numScroll.value) / matchedResponsiveOptionsData.numScroll))

      totalShiftedItems.value = matchedResponsiveOptionsData.numScroll * page * -1

      if (isCircularFn()) {
        totalShiftedItems.value -= matchedResponsiveOptionsData.numVisible
      }

      d_numScroll.value = matchedResponsiveOptionsData.numScroll

      emit('update:page', page)
      d_page.value = page
    }

    if (d_numVisible.value !== matchedResponsiveOptionsData.numVisible) {
      d_numVisible.value = matchedResponsiveOptionsData.numVisible
    }
  }
}

// navBackward/navForward receive a real DOM event (click/touch) or, from the
// props.page watcher, an empty `{}` placeholder; only `.cancelable` and
// `.preventDefault()` are read, and the `e.cancelable` guard keeps the
// placeholder from ever reaching preventDefault.
type CarouselNavEvent = Event | Record<string, never>

function navBackward(e: CarouselNavEvent, index?: number) {
  if (d_circular.value || d_page.value !== 0) {
    step(1, index)
  }

  allowAutoplay.value = false

  if (e.cancelable) {
    e.preventDefault()
  }
}

function navForward(e: CarouselNavEvent, index?: number) {
  if (d_circular.value || d_page.value < totalIndicators.value - 1) {
    step(-1, index)
  }

  allowAutoplay.value = false

  if (e.cancelable) {
    e.preventDefault()
  }
}

function onIndicatorClick(e: MouseEvent, index: number) {
  const page = d_page.value

  if (index > page) {
    navForward(e, index)
  }
  else if (index < page) {
    navBackward(e, index)
  }
}

function onTransitionEnd() {
  if (itemsContainer.value) {
    !base.isUnstyled.value && addClass(itemsContainer.value, 'p-items-hidden')
    itemsContainer.value.style.transition = ''

    if ((d_page.value === 0 || d_page.value === totalIndicators.value - 1) && isCircularFn()) {
      itemsContainer.value.style.transform = isVertical()
        ? `translate3d(0, ${totalShiftedItems.value * (100 / d_numVisible.value)}%, 0)`
        : `translate3d(${totalShiftedItems.value * (100 / d_numVisible.value)}%, 0, 0)`
    }
  }
}

function onTouchStart(e: TouchEvent) {
  const touchobj = e.changedTouches[0]

  startPos = {
    x: touchobj.pageX,
    y: touchobj.pageY,
  }
}

function onTouchMove(e: TouchEvent) {
  const touchobj = e.changedTouches[0]
  const diff = isVertical()
    ? touchobj.pageY - startPos!.y
    : touchobj.pageX - startPos!.x

  if (Math.abs(diff) > swipeThreshold.value && e.cancelable) {
    e.preventDefault()
  }
}

function onTouchEnd(e: TouchEvent) {
  const touchobj = e.changedTouches[0]

  if (isVertical()) {
    changePageOnTouch(e, touchobj.pageY - startPos!.y)
  }
  else {
    changePageOnTouch(e, touchobj.pageX - startPos!.x)
  }
}

function changePageOnTouch(e: TouchEvent, diff: number) {
  if (Math.abs(diff) > swipeThreshold.value) {
    if (diff < 0) {
      // left
      navForward(e)
    }
    else {
      // right
      navBackward(e)
    }
  }
}

function onIndicatorKeydown(event: KeyboardEvent) {
  switch (event.code) {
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

    case 'ArrowUp':
    case 'ArrowDown':
    case 'PageUp':
    case 'PageDown':
      event.preventDefault()
      break

    case 'Tab':
      onTabKey()
      break

    default:
      break
  }
}

function onRightKey() {
  const indicators = [
    ...find(indicatorContent.value!, '[data-pc-section="indicator"]'),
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
    ...find(indicatorContent.value!, '[data-pc-section="indicator"]'),
  ]
  const activeIndex = findFocusedIndicatorIndex()

  changedFocusedIndicator(activeIndex, indicators.length - 1)
}

function onTabKey() {
  const indicators = [
    ...find(indicatorContent.value!, '[data-pc-section="indicator"]'),
  ]
  // NB: verbatim — getAttribute returns a string, so `=== true` is always
  // false here (original quirk); highlightedIndex stays -1.
  const highlightedIndex = indicators.findIndex(ind => getAttribute(ind, 'data-p-active') === true)

  const activeIndicator = findSingle(indicatorContent.value!, '[data-pc-section="indicator"] > button[tabindex="0"]')
  const activeIndex = indicators.findIndex(ind => ind === activeIndicator!.parentElement)

  const activeCell = indicators[activeIndex].children[0] as HTMLElement
  const highlightedCell = indicators[highlightedIndex].children[0] as HTMLElement
  activeCell.tabIndex = -1
  highlightedCell.tabIndex = 0
}

function findFocusedIndicatorIndex() {
  const indicators = [
    ...find(indicatorContent.value!, '[data-pc-section="indicator"]'),
  ]
  const activeIndicator = findSingle(indicatorContent.value!, '[data-pc-section="indicator"] > button[tabindex="0"]')

  return indicators.findIndex(ind => ind === activeIndicator!.parentElement)
}

function changedFocusedIndicator(prevInd: number, nextInd: number) {
  const indicators = [
    ...find(indicatorContent.value!, '[data-pc-section="indicator"]'),
  ]

  const prevCell = indicators[prevInd].children[0] as HTMLElement
  const nextCell = indicators[nextInd].children[0] as HTMLElement

  prevCell.tabIndex = -1
  nextCell.tabIndex = 0
  nextCell.focus()
}

function bindDocumentListeners() {
  if (!documentResizeListener) {
    // NB: the original wrapper declared `(e)` and forwarded it to
    // calculatePosition, which ignores its arguments — behavior identical.
    documentResizeListener = () => {
      calculatePosition()
    }

    window.addEventListener('resize', documentResizeListener)
  }
}

function unbindDocumentListeners() {
  if (documentResizeListener) {
    window.removeEventListener('resize', documentResizeListener)
    documentResizeListener = null
  }
}

function startAutoplay() {
  interval = setInterval(() => {
    if (d_page.value === totalIndicators.value - 1) {
      step(-1, 0)
    }
    else {
      step(-1, d_page.value + 1)
    }
  }, props.autoplayInterval)
}

function stopAutoplay() {
  if (interval) {
    clearInterval(interval)
  }
}

function createStyle() {
  if (!carouselStyle) {
    carouselStyle = document.createElement('style')
    carouselStyle.type = 'text/css'
    setAttribute(carouselStyle, 'nonce', base.hostInstance.$diatonicvue?.config?.csp?.nonce)
    document.body.appendChild(carouselStyle)
  }

  let innerHTML = `
            .p-carousel[${base.$attrSelector}] .p-carousel-item {
                flex: 1 0 ${100 / d_numVisible.value}%
            }
        `

  if (props.responsiveOptions && !base.isUnstyled.value) {
    const _responsiveOptions = [...(props.responsiveOptions as CarouselResponsiveOptions[])]
    const comparer = localeComparator()

    _responsiveOptions.sort((data1, data2) => {
      const value1 = data1.breakpoint
      const value2 = data2.breakpoint

      return sort(value1, value2, -1, comparer)
    })

    for (let i = 0; i < _responsiveOptions.length; i++) {
      const res = _responsiveOptions[i]

      innerHTML += `
                    @media screen and (max-width: ${res.breakpoint}) {
                        .p-carousel[${base.$attrSelector}] .p-carousel-item {
                            flex: 1 0 ${100 / res.numVisible}%
                        }
                    }
                `
    }
  }

  carouselStyle.innerHTML = innerHTML
}

function isVertical() {
  return props.orientation === 'vertical'
}

function hasValidItemCount() {
  return props.value && props.value.length > d_numVisible.value
}

// NB: renamed from the original's `isCircular` method — the local const of
// the same name inside step()/updated() would shadow it; the method keeps
// its name on the component surface via this alias target. Behavior
// identical.
function isCircularFn() {
  return hasValidItemCount() && d_circular.value
}

function isAutoplay() {
  return hasValidItemCount() && props.autoplayInterval && allowAutoplay.value
}

function firstIndex() {
  return isCircularFn()
    ? -1 * (totalShiftedItems.value + d_numVisible.value)
    : totalShiftedItems.value * -1
}

function lastIndex() {
  return firstIndex() + d_numVisible.value - 1
}

function ariaSlideNumber(value: number) {
  return base.hostInstance.$diatonicvue.config.locale.aria
    ? base.hostInstance.$diatonicvue.config.locale.aria.slideNumber.replace(/\{slideNumber\}/g, value)
    : undefined
}

function ariaPageLabel(value: number) {
  return base.hostInstance.$diatonicvue.config.locale.aria
    ? base.hostInstance.$diatonicvue.config.locale.aria.pageLabel.replace(/\{page\}/g, value)
    : undefined
}

onMounted(() => {
  let stateChanged = false

  createStyle()
  calculatePosition()

  if (props.responsiveOptions) {
    bindDocumentListeners()
  }

  if (isCircularFn()) {
    let _totalShiftedItems = totalShiftedItems.value

    if (d_page.value === 0) {
      _totalShiftedItems = -1 * d_numVisible.value
    }
    else if (_totalShiftedItems === 0) {
      _totalShiftedItems = -1 * props.value.length

      if (remainingItems.value > 0) {
        isRemainingItemsAdded = true
      }
    }

    if (_totalShiftedItems !== totalShiftedItems.value) {
      totalShiftedItems.value = _totalShiftedItems

      stateChanged = true
    }
  }

  if (!stateChanged && isAutoplay()) {
    startAutoplay()
  }
})

onUpdated(() => {
  if (!empty.value) {
    const isCircular = isCircularFn()
    let stateChanged = false
    let _totalShiftedItems = totalShiftedItems.value

    if (props.autoplayInterval) {
      stopAutoplay()
    }

    // NB: verbatim — `d_oldValue.length` with a null initial value is the
    // original's expression; it is unreachable in practice (the first
    // condition short-circuits on the first update, and d_oldValue is set
    // to value at the end of that block) and mirrored 1:1.
    if (d_oldNumScroll.value !== d_numScroll.value || d_oldNumVisible.value !== d_numVisible.value || d_oldValue.value!.length !== props.value.length) {
      remainingItems.value = (props.value.length - d_numVisible.value) % d_numScroll.value

      let page = d_page.value

      if (totalIndicators.value !== 0 && page >= totalIndicators.value) {
        page = totalIndicators.value - 1
        emit('update:page', page)
        d_page.value = page
        stateChanged = true
      }

      _totalShiftedItems = page * d_numScroll.value * -1

      if (isCircular) {
        _totalShiftedItems -= d_numVisible.value
      }

      if (page === totalIndicators.value - 1 && remainingItems.value > 0) {
        _totalShiftedItems += -1 * remainingItems.value + d_numScroll.value
        isRemainingItemsAdded = true
      }
      else {
        isRemainingItemsAdded = false
      }

      if (_totalShiftedItems !== totalShiftedItems.value) {
        totalShiftedItems.value = _totalShiftedItems
        stateChanged = true
      }

      d_oldNumScroll.value = d_numScroll.value
      d_oldNumVisible.value = d_numVisible.value
      d_oldValue.value = props.value
      itemsContainer.value!.style.transform = isVertical()
        ? `translate3d(0, ${_totalShiftedItems * (100 / d_numVisible.value)}%, 0)`
        : `translate3d(${_totalShiftedItems * (100 / d_numVisible.value)}%, 0, 0)`
    }

    if (isCircular) {
      if (d_page.value === 0) {
        _totalShiftedItems = -1 * d_numVisible.value
      }
      else if (_totalShiftedItems === 0) {
        _totalShiftedItems = -1 * props.value.length

        if (remainingItems.value > 0) {
          isRemainingItemsAdded = true
        }
      }

      if (_totalShiftedItems !== totalShiftedItems.value) {
        totalShiftedItems.value = _totalShiftedItems

        stateChanged = true
      }
    }

    if (!stateChanged && isAutoplay()) {
      startAutoplay()
    }
  }
})

onBeforeUnmount(() => {
  if (props.responsiveOptions) {
    unbindDocumentListeners()
  }

  if (props.autoplayInterval) {
    stopAutoplay()
  }
})

// Provide $pcCarousel and $parentInstance (mirroring BaseCarousel's provide
// topology)
provide('$pcCarousel', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" role="region" v-bind="base.ptmi('root')">
    <div v-if="$slots.header" :class="base.cx('header')" v-bind="base.ptm('header')">
      <slot name="header" />
    </div>
    <div v-if="!empty" :class="[base.cx('contentContainer'), containerClass]" v-bind="base.ptm('contentContainer')">
      <div :class="[base.cx('content'), contentClass]" :aria-live="allowAutoplay ? 'polite' : 'off'" v-bind="base.ptm('content')">
        <Button
          v-if="showNavigators"
          :class="base.cx('pcPrevButton')"
          :disabled="backwardIsDisabled"
          :aria-label="ariaPrevButtonLabel"
          :unstyled="unstyled"
          v-bind="prevButtonProps"
          :pt="base.ptm('pcPrevButton')"
          data-pc-group-section="navigator"
          @click="navBackward"
        >
          <template #icon="slotProps">
            <slot name="previcon">
              <!-- NB: 'ChevronUpIcon'/'ChevronLeftIcon' were registered in
                   the original's components and used as strings in :is —
                   passed as setup bindings (Accordion precedent); identical
                   components. NB2: the original bound slotProps.icon here
                   (the next button binds slotProps.class) — a latent bug:
                   the icon slot only provides `class`, so the prev icon
                   never received it; fixed to match the next button. -->
              <component :is="isVertical() ? ChevronUpIcon : ChevronLeftIcon" :class="slotProps.class" v-bind="base.ptm('pcPrevButton').icon" />
            </slot>
          </template>
        </Button>
        <div :class="base.cx('viewport')" :style="[{ height: isVertical() ? verticalViewPortHeight : 'auto' }]" v-bind="base.ptm('viewport')" @touchend="onTouchEnd" @touchstart="onTouchStart" @touchmove="onTouchMove">
          <div ref="itemsContainer" :class="base.cx('itemList')" v-bind="base.ptm('itemList')" @transitionend="onTransitionEnd">
            <template v-if="isCircularFn()">
              <div
                v-for="(item, index) of value.slice(-1 * d_numVisible)"
                :key="`${index}_scloned`"
                :class="base.cx('itemClone', { index, value, totalShiftedItems, d_numVisible })"
                v-bind="base.ptm('itemClone')"
                :data-p-carousel-item-active="totalShiftedItems * -1 === value.length + d_numVisible"
                :data-p-carousel-item-start="index === 0"
                :data-p-carousel-item-end="value.slice(-1 * d_numVisible).length - 1 === index"
              >
                <slot name="item" :data="item" :index="index" />
              </div>
            </template>
            <div
              v-for="(item, index) of value"
              :key="index"
              :class="base.cx('item', { index })"
              role="group"
              :aria-hidden="firstIndex() > Number(index) || lastIndex() < Number(index) ? true : undefined"
              :aria-label="ariaSlideNumber(Number(index))"
              :aria-roledescription="ariaSlideLabel"
              v-bind="getItemPTOptions('item', Number(index))"
              :data-p-carousel-item-active="firstIndex() <= Number(index) && lastIndex() >= Number(index)"
              :data-p-carousel-item-start="firstIndex() === index"
              :data-p-carousel-item-end="lastIndex() === index"
            >
              <slot name="item" :data="item" :index="index" />
            </div>
            <template v-if="isCircularFn()">
              <div v-for="(item, index) of value.slice(0, d_numVisible)" :key="`${index}_fcloned`" :class="base.cx('itemClone', { index, value, totalShiftedItems, d_numVisible })" v-bind="base.ptm('itemClone')">
                <slot name="item" :data="item" :index="index" />
              </div>
            </template>
          </div>
        </div>
        <Button
          v-if="showNavigators"
          :class="base.cx('pcNextButton')"
          :disabled="forwardIsDisabled"
          :aria-label="ariaNextButtonLabel"
          :unstyled="unstyled"
          v-bind="nextButtonProps"
          :pt="base.ptm('pcNextButton')"
          data-pc-group-section="navigator"
          @click="navForward"
        >
          <template #icon="slotProps">
            <slot name="nexticon">
              <!-- NB: 'ChevronDownIcon'/'ChevronRightIcon' — registered in
                   the original, passed as setup bindings (Accordion
                   precedent). -->
              <component :is="isVertical() ? ChevronDownIcon : ChevronRightIcon" :class="slotProps.class" v-bind="base.ptm('pcNextButton').icon" />
            </slot>
          </template>
        </Button>
      </div>
      <ul v-if="totalIndicators >= 0 && showIndicators" ref="indicatorContent" :class="[base.cx('indicatorList'), indicatorsContentClass]" v-bind="base.ptm('indicatorList')" @keydown="onIndicatorKeydown">
        <li v-for="(indicator, i) of totalIndicators" :key="`p-carousel-indicator-${i.toString()}`" :class="base.cx('indicator', { index: i })" v-bind="getIndicatorPTOptions('indicator', i)" :data-p-active="d_page === i">
          <button
            :class="base.cx('indicatorButton')"
            type="button"
            :tabindex="d_page === i ? '0' : '-1'"
            :aria-label="ariaPageLabel(i + 1)"
            :aria-current="d_page === i ? 'page' : undefined"
            v-bind="getIndicatorPTOptions('indicatorButton', i)"
            @click="onIndicatorClick($event, i)"
          />
        </li>
      </ul>
    </div>
    <slot v-else name="empty">
      {{ emptyMessageText }}
    </slot>
    <div v-if="$slots.footer" :class="base.cx('footer')" v-bind="base.ptm('footer')">
      <slot name="footer" />
    </div>
  </div>
</template>
