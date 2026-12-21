<script setup lang="ts">
import type { GalleriaResponsiveOptions } from './Galleria'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import ChevronLeftIcon from '@diatonicvue/icons/chevronleft'
import ChevronRightIcon from '@diatonicvue/icons/chevronright'
import ChevronUpIcon from '@diatonicvue/icons/chevronup'
import { addClass, find, findSingle, getAttribute, removeClass, setAttribute } from 'diatonicuix/utils/dom'
import { localeComparator, sort } from 'diatonicuix/utils/object'
import vRipple from 'diatonicvue/ripple'
import { computed, onBeforeUnmount, onMounted, onUpdated, reactive, ref, watch } from 'vue'

// NB: the template's `:is` icon fallbacks bind the imported components
// (ChevronUpIcon/ChevronLeftIcon/ChevronDownIcon/ChevronRightIcon — the
// isVertical ternaries) instead of the original's string names — string `:is`
// names do not resolve against <script setup> bindings at runtime
// (resolveDynamicComponent → resolveAsset checks registrations, not setup scope).

defineOptions({
  name: 'GalleriaThumbnails',
  // hostName: the original declares `hostName: 'Galleria'` on itself — the
  // component has no own style, so the host walk resolves Galleria's facade
  // (and its GalleriaStyle) through the `$parentInstance` chain.
  hostName: 'Galleria',
})

// Props verbatim from the original (extends BaseComponent → baseComponentProps).
const props = defineProps({
  ...baseComponentProps,
  containerId: {
    type: String,
    default: null,
  },
  value: {
    type: Array,
    default: null,
  },
  numVisible: {
    type: Number,
    default: 3,
  },
  activeIndex: {
    type: Number,
    default: 0,
  },
  isVertical: {
    type: Boolean,
    default: false,
  },
  slideShowActive: {
    type: Boolean,
    default: false,
  },
  circular: {
    type: Boolean,
    default: false,
  },
  responsiveOptions: {
    type: Array,
    default: null,
  },
  contentHeight: {
    type: String,
    default: '300px',
  },
  showThumbnailNavigators: {
    type: Boolean,
    default: true,
  },
  templates: {
    type: null,
    default: null,
  },
  prevButtonProps: {
    type: null,
    default: null,
  },
  nextButtonProps: {
    type: null,
    default: null,
  },
})

const emit = defineEmits(['stop-slideshow', 'update:activeIndex'])

// The original's mutable non-reactive instance fields → closure lets (exact
// Options semantics). NB: `startPos`/`thumbnailsStyle`/`sortedResponsiveOptions`
// were declared as root-level custom options with `= null` initializers — dead
// declarations (Vue never proxies unknown options, so the first read was
// `undefined`, verified empirically) → lets carry no initializer.
// `documentResizeListener` was not even declared in the original.
let startPos: { x: number, y: number } | undefined
let thumbnailsStyle: HTMLStyleElement | null
let sortedResponsiveOptions: GalleriaResponsiveOptions[] | null
let documentResizeListener: (() => void) | null

// Template ref for the items container (the original read `this.$refs.itemsContainer`).
const itemsContainer = ref<HTMLElement | null>(null)

// Mirrors the original's `data()` state; backs the `$params.state`/`$data`
// channel. NB: the original's dead `page: 0` data member (no reads anywhere)
// is deleted.
const state = reactive({
  d_numVisible: props.numVisible,
  d_oldNumVisible: props.numVisible,
  d_activeIndex: props.activeIndex,
  d_oldActiveItemIndex: props.activeIndex,
  totalShiftedItems: 0,
})

// Facade-read surface for GalleriaStyle's thumbnailPrevButton/thumbnailNextButton/
// thumbnailItem callbacks (called through this component's `ptm`): the computeds
// stay live through the facade's unref-on-read. Filled after the definitions
// (TabView precedent).
const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { exposed, state })

const ariaPrevButtonLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.prevPageLabel : undefined
})

const ariaNextButtonLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.nextPageLabel : undefined
})

const isNavBackwardDisabled = computed(() => {
  return (!props.circular && state.d_activeIndex === 0) || props.value.length <= state.d_numVisible
})

const isNavForwardDisabled = computed(() => {
  return (!props.circular && state.d_activeIndex === props.value.length - 1) || props.value.length <= state.d_numVisible
})

watch(() => props.numVisible, (newValue, oldValue) => {
  state.d_numVisible = newValue
  state.d_oldNumVisible = oldValue
})

watch(() => props.activeIndex, (newValue, oldValue) => {
  state.d_activeIndex = newValue
  state.d_oldActiveItemIndex = oldValue
})

onMounted(() => {
  createStyle()
  calculatePosition()

  if (props.responsiveOptions) {
    bindDocumentListeners()
  }
})

onUpdated(() => {
  let totalShiftedItems = state.totalShiftedItems

  if (state.d_oldNumVisible !== state.d_numVisible || state.d_oldActiveItemIndex !== state.d_activeIndex) {
    if (state.d_activeIndex <= getMedianItemIndex()) {
      totalShiftedItems = 0
    }
    else if (props.value.length - state.d_numVisible + getMedianItemIndex() < state.d_activeIndex) {
      totalShiftedItems = state.d_numVisible - props.value.length
    }
    else if (props.value.length - state.d_numVisible < state.d_activeIndex && state.d_numVisible % 2 === 0) {
      totalShiftedItems = state.d_activeIndex * -1 + getMedianItemIndex() + 1
    }
    else {
      totalShiftedItems = state.d_activeIndex * -1 + getMedianItemIndex()
    }

    if (totalShiftedItems !== state.totalShiftedItems) {
      state.totalShiftedItems = totalShiftedItems
    }

    itemsContainer.value!.style.transform = props.isVertical
      ? `translate3d(0, ${totalShiftedItems * (100 / state.d_numVisible)}%, 0)`
      : `translate3d(${totalShiftedItems * (100 / state.d_numVisible)}%, 0, 0)`

    if (state.d_oldActiveItemIndex !== state.d_activeIndex) {
      document.body.setAttribute('data-p-items-hidden', 'false')
      !base.isUnstyled.value && removeClass(itemsContainer.value!, 'p-items-hidden')
      itemsContainer.value!.style.transition = 'transform 500ms ease 0s'
    }

    state.d_oldActiveItemIndex = state.d_activeIndex
    state.d_oldNumVisible = state.d_numVisible
  }
})

onBeforeUnmount(() => {
  if (props.responsiveOptions) {
    unbindDocumentListeners()
  }

  if (thumbnailsStyle) {
    thumbnailsStyle.parentNode!.removeChild(thumbnailsStyle)
  }
})

function step(dir: number) {
  let totalShiftedItems = state.totalShiftedItems + dir

  if (dir < 0 && -1 * totalShiftedItems + state.d_numVisible > props.value.length - 1) {
    totalShiftedItems = state.d_numVisible - props.value.length
  }
  else if (dir > 0 && totalShiftedItems > 0) {
    totalShiftedItems = 0
  }

  if (props.circular) {
    if (dir < 0 && props.value.length - 1 === state.d_activeIndex) {
      totalShiftedItems = 0
    }
    else if (dir > 0 && state.d_activeIndex === 0) {
      totalShiftedItems = state.d_numVisible - props.value.length
    }
  }

  if (itemsContainer.value) {
    document.body.setAttribute('data-p-items-hidden', 'false')
    !base.isUnstyled.value && removeClass(itemsContainer.value, 'p-items-hidden')
    itemsContainer.value.style.transform = props.isVertical
      ? `translate3d(0, ${totalShiftedItems * (100 / state.d_numVisible)}%, 0)`
      : `translate3d(${totalShiftedItems * (100 / state.d_numVisible)}%, 0, 0)`
    itemsContainer.value.style.transition = 'transform 500ms ease 0s'
  }

  state.totalShiftedItems = totalShiftedItems
}

// NB: original quirk kept verbatim — `this.stopSlideShow` is a self-reference
// (always truthy), so the condition reduces to `slideShowActive && true`.
function stopSlideShow() {
  if (props.slideShowActive && !!stopSlideShow) {
    emit('stop-slideshow')
  }
}

function getMedianItemIndex() {
  const index = Math.floor(state.d_numVisible / 2)

  return state.d_numVisible % 2
    ? index
    : index - 1
}

function navBackward(e: MouseEvent | TouchEvent) {
  stopSlideShow()

  const prevItemIndex = state.d_activeIndex !== 0
    ? state.d_activeIndex - 1
    : 0
  const diff = prevItemIndex + state.totalShiftedItems

  if (state.d_numVisible - diff - 1 > getMedianItemIndex() && (-1 * state.totalShiftedItems !== 0 || props.circular)) {
    step(1)
  }

  const activeIndex = props.circular && state.d_activeIndex === 0
    ? props.value.length - 1
    : prevItemIndex

  emit('update:activeIndex', activeIndex)

  if (e.cancelable) {
    e.preventDefault()
  }
}

function navForward(e: MouseEvent | TouchEvent) {
  stopSlideShow()

  const nextItemIndex = state.d_activeIndex === props.value.length - 1
    ? props.value.length - 1
    : state.d_activeIndex + 1

  if (nextItemIndex + state.totalShiftedItems > getMedianItemIndex() && (-1 * state.totalShiftedItems < getTotalPageNumber() - 1 || props.circular)) {
    step(-1)
  }

  const activeIndex = props.circular && props.value.length - 1 === state.d_activeIndex
    ? 0
    : nextItemIndex

  emit('update:activeIndex', activeIndex)

  if (e.cancelable) {
    e.preventDefault()
  }
}

function onItemClick(index: number) {
  stopSlideShow()

  const selectedItemIndex = index

  if (selectedItemIndex !== state.d_activeIndex) {
    const diff = selectedItemIndex + state.totalShiftedItems
    let dir = 0

    if (selectedItemIndex < state.d_activeIndex) {
      dir = state.d_numVisible - diff - 1 - getMedianItemIndex()

      if (dir > 0 && -1 * state.totalShiftedItems !== 0) {
        step(dir)
      }
    }
    else {
      dir = getMedianItemIndex() - diff

      if (dir < 0 && -1 * state.totalShiftedItems < getTotalPageNumber() - 1) {
        step(dir)
      }
    }

    emit('update:activeIndex', selectedItemIndex)
  }
}

function onThumbnailKeydown(event: KeyboardEvent, index: number) {
  if (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') {
    onItemClick(index)
    event.preventDefault()
  }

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
  const indicators = find(itemsContainer.value!, '[data-pc-section="thumbnailitem"]')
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
  const indicators = find(itemsContainer.value!, '[data-pc-section="thumbnailitem"]')
  const activeIndex = findFocusedIndicatorIndex()

  changedFocusedIndicator(activeIndex, indicators.length - 1)
}

function onTabKey() {
  const indicators = [
    ...find(itemsContainer.value!, '[data-pc-section="thumbnailitem"]'),
  ]
  const highlightedIndex = indicators.findIndex(ind => getAttribute(ind, 'data-p-active') === true)

  const activeIndicator = findSingle(itemsContainer.value!, '[tabindex="0"]')

  const activeIndex = indicators.findIndex(ind => ind === activeIndicator!.parentElement)

  const activeCell = indicators[activeIndex].children[0] as HTMLElement
  const highlightedCell = indicators[highlightedIndex].children[0] as HTMLElement
  activeCell.tabIndex = -1
  highlightedCell.tabIndex = 0
}

function findFocusedIndicatorIndex() {
  const indicators = [
    ...find(itemsContainer.value!, '[data-pc-section="thumbnailitem"]'),
  ]
  const activeIndicator = findSingle(itemsContainer.value!, '[data-pc-section="thumbnailitem"] > [tabindex="0"]')

  return indicators.findIndex(ind => ind === activeIndicator!.parentElement)
}

function changedFocusedIndicator(prevInd: number, nextInd: number) {
  const indicators = find(itemsContainer.value!, '[data-pc-section="thumbnailitem"]')

  const prevCell = indicators[prevInd].children[0] as HTMLElement
  const nextCell = indicators[nextInd].children[0] as HTMLElement

  prevCell.tabIndex = -1
  nextCell.tabIndex = 0
  nextCell.focus()
}

function onTransitionEnd(e: TransitionEvent) {
  if (itemsContainer.value && e.propertyName === 'transform') {
    document.body.setAttribute('data-p-items-hidden', 'true')
    !base.isUnstyled.value && addClass(itemsContainer.value, 'p-items-hidden')
    itemsContainer.value.style.transition = ''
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
  if (e.cancelable) {
    e.preventDefault()
  }
}

function onTouchEnd(e: TouchEvent) {
  const touchobj = e.changedTouches[0]

  if (props.isVertical) {
    changePageOnTouch(e, touchobj.pageY - startPos!.y)
  }
  else {
    changePageOnTouch(e, touchobj.pageX - startPos!.x)
  }
}

function changePageOnTouch(e: TouchEvent, diff: number) {
  const touchThreshold = 10

  if (Math.abs(diff) < touchThreshold) {
    // only a click/tap
    return
  }
  if (diff < 0) {
    // left
    navForward(e)
  }
  else {
    // right
    navBackward(e)
  }
}

function getTotalPageNumber() {
  return props.value.length > state.d_numVisible
    ? props.value.length - state.d_numVisible + 1
    : 0
}

function createStyle() {
  if (!thumbnailsStyle) {
    thumbnailsStyle = document.createElement('style')
    thumbnailsStyle.type = 'text/css'
    setAttribute(thumbnailsStyle, 'nonce', base.hostInstance.$diatonicvue?.config?.csp?.nonce)
    document.body.appendChild(thumbnailsStyle)
  }

  // NB: the template literal's inner indentation is byte-relevant (the string
  // becomes a <style> element's innerHTML) — kept verbatim from the original.
  let innerHTML = `
                #${props.containerId} [data-pc-section="thumbnailitem"] {
                    flex: 1 0 ${100 / state.d_numVisible}%
                }
            `

  if (props.responsiveOptions && !base.isUnstyled.value) {
    // NB: `type: Array` props infer as `unknown[]` (vue) — narrow to the
    // declared element type (Galleria.ts) for the breakpoint/numVisible reads.
    sortedResponsiveOptions = [...props.responsiveOptions] as GalleriaResponsiveOptions[]
    const comparer = localeComparator()

    sortedResponsiveOptions.sort((data1: GalleriaResponsiveOptions, data2: GalleriaResponsiveOptions) => {
      const value1 = data1.breakpoint
      const value2 = data2.breakpoint

      return sort(value1, value2, -1, comparer)
    })

    for (let i = 0; i < sortedResponsiveOptions.length; i++) {
      const res = sortedResponsiveOptions[i]

      innerHTML += `
                        @media screen and (max-width: ${res.breakpoint}) {
                            #${props.containerId} .p-galleria-thumbnail-item {
                                flex: 1 0 ${100 / res.numVisible}%
                            }
                        }
                    `
    }
  }

  thumbnailsStyle.innerHTML = innerHTML
}

function calculatePosition() {
  if (itemsContainer.value && sortedResponsiveOptions) {
    const windowWidth = window.innerWidth
    let matchedResponsiveData = {
      numVisible: props.numVisible,
    }

    for (let i = 0; i < sortedResponsiveOptions.length; i++) {
      const res = sortedResponsiveOptions[i]

      if (parseInt(res.breakpoint, 10) >= windowWidth) {
        matchedResponsiveData = res
      }
    }

    if (state.d_numVisible !== matchedResponsiveData.numVisible) {
      state.d_numVisible = matchedResponsiveData.numVisible
    }
  }
}

function bindDocumentListeners() {
  if (!documentResizeListener) {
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

// NB: the typo `firstItemAciveIndex` is in the original (read by GalleriaStyle's
// thumbnailItem callback and the template) — preserved verbatim.
function firstItemAciveIndex() {
  return state.totalShiftedItems * -1
}

function lastItemActiveIndex() {
  return firstItemAciveIndex() + state.d_numVisible - 1
}

function isItemActive(index: number) {
  return firstItemAciveIndex() <= index && lastItemActiveIndex() >= index
}

function ariaPageLabel(value: number) {
  return base.hostInstance.$diatonicvue.config.locale.aria
    ? base.hostInstance.$diatonicvue.config.locale.aria.pageLabel.replace(/\{page\}/g, value)
    : undefined
}

Object.assign(exposed, {
  isNavBackwardDisabled,
  isNavForwardDisabled,
  isItemActive,
  firstItemAciveIndex,
  lastItemActiveIndex,
})
</script>

<template>
  <div :class="base.cx('thumbnails')" v-bind="base.ptm('thumbnails')">
    <div :class="base.cx('thumbnailContent')" v-bind="base.ptm('thumbnailContent')">
      <button
        v-if="showThumbnailNavigators"
        v-ripple
        :class="base.cx('thumbnailPrevButton')"
        :disabled="isNavBackwardDisabled"
        type="button"
        :aria-label="ariaPrevButtonLabel"
        v-bind="{ ...prevButtonProps, ...base.ptm('thumbnailPrevButton') }"
        data-pc-group-section="thumbnailnavigator"
        @click="navBackward($event)"
      >
        <component :is="templates.previousthumbnailicon || (isVertical ? ChevronUpIcon : ChevronLeftIcon)" :class="base.cx('thumbnailPrevIcon')" v-bind="base.ptm('thumbnailPrevIcon')" />
      </button>
      <div :class="base.cx('thumbnailsViewport')" :style="{ height: isVertical ? contentHeight : '' }" v-bind="base.ptm('thumbnailsViewport')">
        <div
          ref="itemsContainer"
          :class="base.cx('thumbnailItems')"
          role="tablist"
          v-bind="base.ptm('thumbnailItems')"
          @transitionend="onTransitionEnd($event)"
          @touchstart="onTouchStart($event)"
          @touchmove="onTouchMove($event)"
          @touchend="onTouchEnd($event)"
        >
          <div
            v-for="(item, index) of value"
            :key="`p-galleria-thumbnail-item-${index}`"
            :class="base.cx('thumbnailItem', { index, activeIndex })"
            role="tab"
            :data-p-active="activeIndex === index"
            :aria-selected="activeIndex === index"
            :aria-controls="`${containerId}_item_${index}`"
            v-bind="base.ptm('thumbnailItem')"
            :data-p-galleria-thumbnail-item-current="activeIndex === index"
            :data-p-galleria-thumbnail-item-active="isItemActive(index)"
            :data-p-galleria-thumbnail-item-start="firstItemAciveIndex() === index"
            :data-p-galleria-thumbnail-item-end="lastItemActiveIndex() === index"
            @keydown="onThumbnailKeydown($event, index)"
          >
            <div
              :class="base.cx('thumbnail')"
              :tabindex="activeIndex === index ? '0' : '-1'"
              :aria-label="ariaPageLabel(index + 1)"
              :aria-current="activeIndex === index ? 'page' : undefined"
              v-bind="base.ptm('thumbnail')"
              @click="onItemClick(index)"
            >
              <component :is="templates.thumbnail" v-if="templates.thumbnail" :item="item" />
            </div>
          </div>
        </div>
      </div>
      <button
        v-if="showThumbnailNavigators"
        v-ripple
        :class="base.cx('thumbnailNextButton')"
        :disabled="isNavForwardDisabled"
        type="button"
        :aria-label="ariaNextButtonLabel"
        v-bind="{ ...nextButtonProps, ...base.ptm('thumbnailNextButton') }"
        data-pc-group-section="thumbnailnavigator"
        @click="navForward($event)"
      >
        <component :is="templates.nextthumbnailicon || (isVertical ? ChevronDownIcon : ChevronRightIcon)" :class="base.cx('thumbnailNextIcon')" v-bind="base.ptm('thumbnailNextIcon')" />
      </button>
    </div>
  </div>
</template>
