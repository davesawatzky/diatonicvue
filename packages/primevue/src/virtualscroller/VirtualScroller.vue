<script setup lang="ts">
import { findSingle, getHeight, getWidth, isVisible } from '@primeuix/utils/dom'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import SpinnerIcon from '@primevue/icons/spinner'
import VirtualScrollerStyle from 'primevue/virtualscroller/style'
import { computed, onMounted, onUnmounted, onUpdated, provide, reactive, ref, useSlots, watch } from 'vue'

defineOptions({
  name: 'VirtualScroller',
  inheritAttrs: false,
})

// Props verbatim from BaseVirtualScroller.vue (<script setup> has no props
// inheritance; BaseComponent's pt/ptOptions/unstyled/dt come in via
// baseComponentProps).
const props = defineProps({
  ...baseComponentProps,
  id: {
    type: String,
    default: null,
  },
  style: null,
  class: null,
  items: {
    type: Array,
    default: null,
  },
  itemSize: {
    type: [Number, Array],
    default: 0,
  },
  scrollHeight: null,
  scrollWidth: null,
  orientation: {
    type: String,
    default: 'vertical',
  },
  numToleratedItems: {
    type: Number,
    default: null,
  },
  delay: {
    type: Number,
    default: 0,
  },
  resizeDelay: {
    type: Number,
    default: 10,
  },
  lazy: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  loaderDisabled: {
    type: Boolean,
    default: false,
  },
  columns: {
    type: Array,
    default: null,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  showSpacer: {
    type: Boolean,
    default: true,
  },
  showLoader: {
    type: Boolean,
    default: false,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
  inline: {
    type: Boolean,
    default: false,
  },
  step: {
    type: Number,
    default: 0,
  },
  appendOnly: {
    type: Boolean,
    default: false,
  },
  autoSize: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits([
  'update:numToleratedItems',
  'scroll',
  'scroll-index-change',
  'lazy-load',
])

// The original's mutable non-reactive instance fields (root-level custom
// options) → closure lets (exact Options semantics). NB: NO initializers —
// component-level custom options are NOT seeded onto the instance (first read
// is `undefined`, the declared defaults — null/0/false/{} — are dead).
let element: any
let content: any
let scrollTimeout: any
let resizeTimeout: any
let defaultWidth: any
let defaultHeight: any
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- write-only member (the original's defaultContentWidth root option is dead — never seeded; the viewInit/onResize write is never read outside the commented-out autoSize block — parity mirror)
let defaultContentWidth: any
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- write-only member (same as defaultContentWidth)
let defaultContentHeight: any
let isRangeChanged: any
let lazyLoadState: any
let resizeListener: any
let resizeObserver: any
let initialized: any

// The original's orientation methods (defined ahead of the data refs because
// data()'s `const both = this.isBoth()` call site needs them at setup time;
// function declarations hoist regardless).
function isVertical() {
  return props.orientation === 'vertical'
}

function isHorizontal() {
  return props.orientation === 'horizontal'
}

function isBoth() {
  return props.orientation === 'both'
}

// Mirrors the original's `data()` state — `both` mirrors data()'s
// `const both = this.isBoth()`. Top-level refs so VTU's setData
// (`__isScriptSetup` → setupState merge) can write them.
const both = isBoth()

const first = ref<any>(both
  ? { rows: 0, cols: 0 }
  : 0)
const last = ref<any>(both
  ? { rows: 0, cols: 0 }
  : 0)
const page = ref<any>(both
  ? { rows: 0, cols: 0 }
  : 0)
const numItemsInViewport = ref<any>(both
  ? { rows: 0, cols: 0 }
  : 0)
const lastScrollPos = ref<any>(both
  ? { top: 0, left: 0 }
  : 0)
const d_numToleratedItems = ref<any>(props.numToleratedItems)
const d_loading = ref<boolean>(props.loading)
const loaderArr = ref<any[]>([])
const spacerStyle = ref<Record<string, any>>({})
const contentStyle = ref<Record<string, any>>({})

// The reactive mirror backs the `$params.state` / `$data` channel for PT
// callbacks. NB: the keys match the VirtualScrollerState d.ts, which mirrors
// the original data() exactly (OrderListState NB precedent: mirror the
// original data(), not the d.ts — here they agree).
const state = reactive({
  first,
  last,
  page,
  numItemsInViewport,
  lastScrollPos,
  d_numToleratedItems,
  d_loading,
  loaderArr,
  spacerStyle,
  contentStyle,
})

// Public surface via the facade `exposed:` channel (never defineExpose — the
// composable assigns instance.exposed = hostInstance, so template refs and the
// $pcVirtualScroller inject channel see this). VirtualScrollerMethods declares
// scrollTo/scrollToIndex/scrollInView/getRenderedRange; the slot-prop-reachable
// members (getOptions/getLoaderOptions via the content slot, contentRef via
// `:content-ref`) join them (FileUpload precedent). elementRef stays internal
// (template-ref only, never handed to user code). Filled after definitions.
const exposed: Record<string, any> = {}

// NB: BaseVirtualScroller's `beforeMount() { VirtualScrollerStyle.loadCSS(...) }`
// is superseded — useBaseComponent's style loading (_loadCoreStyles) loads the
// `style` option with the config nonce, identical semantics.
const base = useBaseComponent(props, { style: VirtualScrollerStyle, exposed, state })

// Provide $pcVirtualScroller and $parentInstance (mirroring BaseVirtualScroller's
// provide topology) so child components and legacy $parentInstance consumers see
// this instance.
provide('$pcVirtualScroller', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// `$slots` is a template-only convenience — in <script setup> code it is a free
// identifier (ReferenceError); useSlots() returns the same slots proxy the
// original's `this.$slots` read (Badge precedent).
const slots = useSlots()

const containerClass = computed(() => {
  return [
    'p-virtualscroller',
    props.class,
    {
      'p-virtualscroller-inline': props.inline,
      'p-virtualscroller-both p-both-scroll': isBoth(),
      'p-virtualscroller-horizontal p-horizontal-scroll': isHorizontal(),
    },
  ]
})
const contentClass = computed(() => {
  return [
    'p-virtualscroller-content',
    {
      'p-virtualscroller-loading': d_loading.value,
    },
  ]
})
const loaderClass = computed(() => {
  return [
    'p-virtualscroller-loader',
    {
      'p-virtualscroller-loader-mask': !slots.loader,
    },
  ]
})
const loadedItems = computed(() => {
  if (props.items && !d_loading.value) {
    if (isBoth()) {
      return (props.items as any[]).slice(props.appendOnly ? 0 : first.value.rows, last.value.rows).map(item => (props.columns
        ? item
        : item.slice(props.appendOnly ? 0 : first.value.cols, last.value.cols)))
    }
    else if (isHorizontal() && props.columns) {
      return props.items
    }
    else {
      return (props.items as any[]).slice(props.appendOnly ? 0 : first.value, last.value)
    }
  }

  return []
})
const loadedRows = computed(() => {
  return d_loading.value
    ? (props.loaderDisabled
        ? loaderArr.value
        : [])
    : loadedItems.value
})
const loadedColumns = computed(() => {
  if (props.columns) {
    const both = isBoth()
    const horizontal = isHorizontal()

    if (both || horizontal) {
      return d_loading.value && props.loaderDisabled
        ? (both ? loaderArr.value[0] : loaderArr.value)
        : (props.columns as any[]).slice(both ? first.value.cols : first.value, both ? last.value.cols : last.value)
    }
  }

  return props.columns
})

// Watch order mirrors the original `watch` option (registration order is the
// same-tick flush order).
watch(() => props.numToleratedItems, (newValue) => {
  d_numToleratedItems.value = newValue
})
watch(() => props.loading, (newValue, oldValue) => {
  if (props.lazy && newValue !== oldValue && newValue !== d_loading.value) {
    d_loading.value = newValue
  }
})
watch(() => props.items, (newValue, oldValue) => {
  if (!oldValue || oldValue.length !== (newValue || []).length) {
    init()
    calculateAutoSize()
  }
}, { deep: true })
watch(() => (props.itemSize as any), () => {
  init()
  calculateAutoSize()
})
watch(() => props.orientation, () => {
  lastScrollPos.value = isBoth()
    ? { top: 0, left: 0 }
    : 0
})
watch(() => props.scrollHeight, () => {
  init()
  calculateAutoSize()
})
watch(() => props.scrollWidth, () => {
  init()
  calculateAutoSize()
})

onMounted(() => {
  viewInit()

  lastScrollPos.value = isBoth()
    ? { top: 0, left: 0 }
    : 0
  lazyLoadState = lazyLoadState || {}
})

onUpdated(() => {
  !initialized && viewInit()
})

onUnmounted(() => {
  unbindResizeListener()

  initialized = false
})

function viewInit() {
  if (isVisible(element)) {
    setContentEl(content)
    init()
    calculateAutoSize()

    defaultWidth = getWidth(element)
    defaultHeight = getHeight(element)
    defaultContentWidth = getWidth(content)
    defaultContentHeight = getHeight(content)
    initialized = true
  }

  if (element) {
    bindResizeListener()
  }
}

function init() {
  if (!props.disabled) {
    setSize()
    calculateOptions()
    setSpacerSize()
  }
}

function scrollTo(options?: any) {
  // this.lastScrollPos = this.both ? { top: 0, left: 0 } : 0;
  element && element.scrollTo(options)
}

function scrollToIndex(index: any, behavior: any = 'auto') {
  const both = isBoth()
  const horizontal = isHorizontal()
  const valid = both
    ? index.every((i: any) => i > -1)
    : index > -1

  if (valid) {
    // NB: renamed from the original's `first` local — a same-named const would
    // shadow the top-level `first` ref (the `.value` read would TDZ).
    const currentFirst = first.value
    const { scrollTop = 0, scrollLeft = 0 } = element
    const { numToleratedItems } = calculateNumItems()
    const contentPos = getContentPosition()
    const itemSize = props.itemSize as any
    const calculateFirst = (_index: any = 0, _numT: any) => (_index <= _numT
      ? 0
      : _index)
    const calculateCoord = (_first: any, _size: any, _cpos: any) => _first * _size + _cpos
    // NB: renamed from the original's `scrollTo` local helper — a same-named
    // const would shadow the top-level `scrollTo` function and recurse into
    // itself instead of calling it (Carousel isCircular precedent, inverted).
    const scrollToPosition = (left: any = 0, top: any = 0) => scrollTo({ left, top, behavior })
    let newFirst: any = both
      ? { rows: 0, cols: 0 }
      : 0
    // NB: renamed from the original's `isRangeChanged` local — the write below
    // targets the top-level closure `isRangeChanged` (the original's root
    // custom option), which a same-named local would shadow.
    let rangeChanged = false
    let isScrollChanged = false

    if (both) {
      newFirst = {
        rows: calculateFirst(index[0], numToleratedItems[0]),
        cols: calculateFirst(index[1], numToleratedItems[1]),
      }
      scrollToPosition(calculateCoord(newFirst.cols, itemSize[1], contentPos.left), calculateCoord(newFirst.rows, itemSize[0], contentPos.top))
      isScrollChanged = lastScrollPos.value.top !== scrollTop || lastScrollPos.value.left !== scrollLeft
      rangeChanged = newFirst.rows !== currentFirst.rows || newFirst.cols !== currentFirst.cols
    }
    else {
      newFirst = calculateFirst(index, numToleratedItems)
      horizontal
        ? scrollToPosition(calculateCoord(newFirst, itemSize, contentPos.left), scrollTop)
        : scrollToPosition(scrollLeft, calculateCoord(newFirst, itemSize, contentPos.top))
      isScrollChanged = lastScrollPos.value !== (horizontal ? scrollLeft : scrollTop)
      rangeChanged = newFirst !== currentFirst
    }

    isRangeChanged = rangeChanged
    isScrollChanged && (first.value = newFirst)
  }
}

function scrollInView(index: any, to: any, behavior: any = 'auto') {
  if (to) {
    const both = isBoth()
    const horizontal = isHorizontal()
    const valid = both
      ? index.every((i: any) => i > -1)
      : index > -1

    if (valid) {
      const { first, viewport } = getRenderedRange()
      // NB: renamed from the original's `scrollTo` local helper (shadow/recursion
      // — see scrollToIndex).
      const scrollToPosition = (left: any = 0, top: any = 0) => scrollTo({ left, top, behavior })
      const isToStart = to === 'to-start'
      const isToEnd = to === 'to-end'

      if (isToStart) {
        if (both) {
          if (viewport.first.rows - first.rows > index[0]) {
            scrollToPosition(viewport.first.cols * (props.itemSize as any)[1], (viewport.first.rows - 1) * (props.itemSize as any)[0])
          }
          else if (viewport.first.cols - first.cols > index[1]) {
            scrollToPosition((viewport.first.cols - 1) * (props.itemSize as any)[1], viewport.first.rows * (props.itemSize as any)[0])
          }
        }
        else {
          if (viewport.first - first > index) {
            const pos = (viewport.first - 1) * (props.itemSize as any)

            horizontal
              ? scrollToPosition(pos, 0)
              : scrollToPosition(0, pos)
          }
        }
      }
      else if (isToEnd) {
        if (both) {
          if (viewport.last.rows - first.rows <= index[0] + 1) {
            scrollToPosition(viewport.first.cols * (props.itemSize as any)[1], (viewport.first.rows + 1) * (props.itemSize as any)[0])
          }
          else if (viewport.last.cols - first.cols <= index[1] + 1) {
            scrollToPosition((viewport.first.cols + 1) * (props.itemSize as any)[1], viewport.first.rows * (props.itemSize as any)[0])
          }
        }
        else {
          if (viewport.last - first <= index + 1) {
            const pos = (viewport.first + 1) * (props.itemSize as any)

            horizontal
              ? scrollToPosition(pos, 0)
              : scrollToPosition(0, pos)
          }
        }
      }
    }
  }
  else {
    scrollToIndex(index, behavior)
  }
}

function getRenderedRange() {
  const calculateFirstInViewport = (_pos: any, _size: any) => Math.floor(_pos / (_size || _pos))

  let firstInViewport: any = first.value
  let lastInViewport: any = 0

  if (element) {
    const both = isBoth()
    const horizontal = isHorizontal()
    const { scrollTop, scrollLeft } = element

    if (both) {
      firstInViewport = {
        rows: calculateFirstInViewport(scrollTop, (props.itemSize as any)[0]),
        cols: calculateFirstInViewport(scrollLeft, (props.itemSize as any)[1]),
      }
      lastInViewport = { rows: firstInViewport.rows + numItemsInViewport.value.rows, cols: firstInViewport.cols + numItemsInViewport.value.cols }
    }
    else {
      const scrollPos = horizontal ? scrollLeft : scrollTop

      firstInViewport = calculateFirstInViewport(scrollPos, (props.itemSize as any))
      lastInViewport = firstInViewport + numItemsInViewport.value
    }
  }

  return {
    first: first.value,
    last: last.value,
    viewport: {
      first: firstInViewport,
      last: lastInViewport,
    },
  }
}

function calculateNumItems() {
  const both = isBoth()
  const horizontal = isHorizontal()
  const itemSize = props.itemSize as any
  const contentPos = getContentPosition()
  const contentWidth = element
    ? element.offsetWidth - contentPos.left
    : 0
  const contentHeight = element
    ? element.offsetHeight - contentPos.top
    : 0
  const calculateNumItemsInViewport = (_contentSize: any, _itemSize: any) => Math.ceil(_contentSize / (_itemSize || _contentSize))
  const calculateNumToleratedItems = (_numItems: any) => Math.ceil(_numItems / 2)
  // NB: the local `numItemsInViewport` intentionally shadows the top-level ref
  // (the original's data field) — the original method also used a bare-name
  // local here and never reads `this.numItemsInViewport` inside this function.
  const numItemsInViewport = both
    ? {
        rows: calculateNumItemsInViewport(contentHeight, itemSize[0]),
        cols: calculateNumItemsInViewport(contentWidth, itemSize[1]),
      }
    : calculateNumItemsInViewport(horizontal ? contentWidth : contentHeight, itemSize)

  const numToleratedItems = d_numToleratedItems.value || (both
    ? [
        calculateNumToleratedItems(numItemsInViewport.rows),
        calculateNumToleratedItems(numItemsInViewport.cols),
      ]
    : calculateNumToleratedItems(numItemsInViewport))

  return { numItemsInViewport, numToleratedItems }
}

function calculateOptions() {
  const both = isBoth()
  // NB: renamed from the original's `first`/`last` locals — they would shadow
  // the top-level refs (the write-backs below target the refs).
  const currentFirst = first.value
  // NB: `numItemsInViewport` destructured under an alias — the ref write-back
  // below would otherwise land on the local (shadow).
  const { numItemsInViewport: viewportNumItems, numToleratedItems } = calculateNumItems()
  const calculateLast = (_first: any, _num: any, _numT: any, _isCols = false) => getLast(_first + _num + (_first < _numT
    ? 2
    : 3) * _numT, _isCols)
  const currentLast = both
    ? {
        rows: calculateLast(currentFirst.rows, viewportNumItems.rows, numToleratedItems[0]),
        cols: calculateLast(currentFirst.cols, viewportNumItems.cols, numToleratedItems[1], true),
      }
    : calculateLast(currentFirst, viewportNumItems, numToleratedItems)

  last.value = currentLast
  numItemsInViewport.value = viewportNumItems
  d_numToleratedItems.value = numToleratedItems
  emit('update:numToleratedItems', d_numToleratedItems.value)

  if (props.showLoader) {
    loaderArr.value = both
      ? Array.from({ length: viewportNumItems.rows }).map(() => Array.from({ length: viewportNumItems.cols }))
      : Array.from({ length: viewportNumItems })
  }

  if (props.lazy) {
    Promise.resolve().then(() => {
      lazyLoadState = {
        first: props.step
          ? (both
              ? { rows: 0, cols: currentFirst.cols }
              : 0)
          : currentFirst,
        last: Math.min(props.step ? props.step : currentLast, props.items?.length || 0),
      }

      emit('lazy-load', lazyLoadState)
    })
  }
}

function calculateAutoSize() {
  if (props.autoSize && !d_loading.value) {
    Promise.resolve().then(() => {
      if (content) {
        const both = isBoth()
        const horizontal = isHorizontal()
        const vertical = isVertical()

        content.style.minHeight = content.style.minWidth = 'auto'
        content.style.position = 'relative'
        element.style.contain = 'none'

        /* const [contentWidth, contentHeight] = [getWidth(this.content), getHeight(this.content)];

                    contentWidth !== this.defaultContentWidth && (this.element.style.width = '');
                    contentHeight !== this.defaultContentHeight && (this.element.style.height = ''); */

        const [width, height] = [
          getWidth(element),
          getHeight(element),
        ];

        (both || horizontal) && (element.style.width = width < defaultWidth
          ? `${width}px`
          : props.scrollWidth || `${defaultWidth}px`);
        (both || vertical) && (element.style.height = height < defaultHeight
          ? `${height}px`
          : props.scrollHeight || `${defaultHeight}px`)

        content.style.minHeight = content.style.minWidth = ''
        content.style.position = ''
        element.style.contain = ''
      }
    })
  }
}

function getLast(last: any = 0, isCols?: any) {
  // NB: the `last` parameter intentionally shadows the top-level ref — the
  // original's method took a same-named parameter and never reads
  // `this.last` inside this function.
  return props.items
    ? Math.min(isCols
        ? (props.columns || props.items[0])?.length || 0
        : props.items?.length || 0, last)
    : 0
}

function getContentPosition() {
  if (content) {
    const style = getComputedStyle(content)
    const left = parseFloat(style.paddingLeft) + Math.max(parseFloat(style.left) || 0, 0)
    const right = parseFloat(style.paddingRight) + Math.max(parseFloat(style.right) || 0, 0)
    const top = parseFloat(style.paddingTop) + Math.max(parseFloat(style.top) || 0, 0)
    const bottom = parseFloat(style.paddingBottom) + Math.max(parseFloat(style.bottom) || 0, 0)

    return {
      left,
      right,
      top,
      bottom,
      x: left + right,
      y: top + bottom,
    }
  }

  return {
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    x: 0,
    y: 0,
  }
}

function setSize() {
  if (element) {
    const both = isBoth()
    const horizontal = isHorizontal()
    const parentElement = element.parentElement
    const width = props.scrollWidth || `${element.offsetWidth || parentElement.offsetWidth}px`
    const height = props.scrollHeight || `${element.offsetHeight || parentElement.offsetHeight}px`
    const setProp = (_name: any, _value: any) => (element.style[_name] = _value)

    if (both || horizontal) {
      setProp('height', height)
      setProp('width', width)
    }
    else {
      setProp('height', height)
    }
  }
}

function setSpacerSize() {
  const items = props.items

  if (items) {
    const both = isBoth()
    const horizontal = isHorizontal()
    const contentPos = getContentPosition()
    const setProp = (_name: any, _value: any, _size: any, _cpos = 0) => (spacerStyle.value = {
      ...spacerStyle.value,
      ...{ [`${_name}`]: `${(_value || []).length * _size + _cpos}px` },
    })

    if (both) {
      setProp('height', items, (props.itemSize as any)[0], contentPos.y)
      setProp('width', props.columns || items[1], (props.itemSize as any)[1], contentPos.x)
    }
    else {
      horizontal
        ? setProp('width', props.columns || items, (props.itemSize as any), contentPos.x)
        : setProp('height', items, (props.itemSize as any), contentPos.y)
    }
  }
}

function setContentPosition(pos?: any) {
  if (content && !props.appendOnly) {
    const both = isBoth()
    const horizontal = isHorizontal()
    // NB: renamed from the original's `first` local — a same-named const would
    // shadow the top-level `first` ref (the `.value` read would TDZ).
    const currentFirst = pos ? pos.first : first.value
    const calculateTranslateVal = (_first: any, _size: any) => _first * _size
    const setTransform = (_x: any = 0, _y: any = 0) => (contentStyle.value = {
      ...contentStyle.value,
      ...{ transform: `translate3d(${_x}px, ${_y}px, 0)` },
    })

    if (both) {
      setTransform(calculateTranslateVal(currentFirst.cols, (props.itemSize as any)[1]), calculateTranslateVal(currentFirst.rows, (props.itemSize as any)[0]))
    }
    else {
      const translateVal = calculateTranslateVal(currentFirst, (props.itemSize as any))

      horizontal
        ? setTransform(translateVal, 0)
        : setTransform(0, translateVal)
    }
  }
}

function onScrollPositionChange(event: any) {
  const target = event.target
  const both = isBoth()
  const horizontal = isHorizontal()
  const contentPos = getContentPosition()
  const calculateScrollPos = (_pos: any, _cpos: any) => (_pos
    ? (_pos > _cpos
        ? _pos - _cpos
        : _pos)
    : 0)
  const calculateCurrentIndex = (_pos: any, _size: any) => Math.floor(_pos / (_size || _pos))

  const calculateTriggerIndex = (_currentIndex: any, _first: any, _last: any, _num: any, _numT: any, _isScrollDownOrRight: any) => {
    return _currentIndex <= _numT
      ? _numT
      : _isScrollDownOrRight
        ? _last - _num - _numT
        : _first + _numT - 1
  }

  const calculateFirst = (_currentIndex: any, _triggerIndex: any, _first: any, _last: any, _num: any, _numT: any, _isScrollDownOrRight: any, _isCols: any) => {
    if (_currentIndex <= _numT)
      return 0
    const firstValue = Math.max(0, _isScrollDownOrRight
      ? (_currentIndex < _triggerIndex
          ? _first
          : _currentIndex - _numT)
      : _currentIndex > _triggerIndex
        ? _first
        : _currentIndex - 2 * _numT)
    const maxFirst = getLast(firstValue, _isCols)
    if (firstValue > maxFirst)
      return maxFirst - _num
    else return firstValue
  }

  const calculateLast = (_currentIndex: any, _first: any, _last: any, _num: any, _numT: any, _isCols: any) => {
    let lastValue = _first + _num + 2 * _numT

    if (_currentIndex >= _numT) {
      lastValue += _numT + 1
    }

    return getLast(lastValue, _isCols)
  }

  const scrollTop = calculateScrollPos(target.scrollTop, contentPos.top)
  const scrollLeft = calculateScrollPos(target.scrollLeft, contentPos.left)

  let newFirst: any = both
    ? { rows: 0, cols: 0 }
    : 0
  let newLast: any = last.value
  // NB: renamed from the original's `isRangeChanged` local — the OR below reads
  // the top-level closure `isRangeChanged` (the original's root custom option),
  // which a same-named local would shadow.
  let rangeChanged = false
  let newScrollPos: any = lastScrollPos.value

  if (both) {
    const isScrollDown = lastScrollPos.value.top <= scrollTop
    const isScrollRight = lastScrollPos.value.left <= scrollLeft

    if (!props.appendOnly || (props.appendOnly && (isScrollDown || isScrollRight))) {
      const currentIndex = {
        rows: calculateCurrentIndex(scrollTop, (props.itemSize as any)[0]),
        cols: calculateCurrentIndex(scrollLeft, (props.itemSize as any)[1]),
      }
      const triggerIndex = {
        rows: calculateTriggerIndex(currentIndex.rows, first.value.rows, last.value.rows, numItemsInViewport.value.rows, d_numToleratedItems.value[0], isScrollDown),
        cols: calculateTriggerIndex(currentIndex.cols, first.value.cols, last.value.cols, numItemsInViewport.value.cols, d_numToleratedItems.value[1], isScrollRight),
      }

      newFirst = {
        rows: calculateFirst(currentIndex.rows, triggerIndex.rows, first.value.rows, last.value.rows, numItemsInViewport.value.rows, d_numToleratedItems.value[0], isScrollDown),
        cols: calculateFirst(currentIndex.cols, triggerIndex.cols, first.value.cols, last.value.cols, numItemsInViewport.value.cols, d_numToleratedItems.value[1], isScrollRight, true),
      }
      newLast = {
        rows: calculateLast(currentIndex.rows, newFirst.rows, last.value.rows, numItemsInViewport.value.rows, d_numToleratedItems.value[0]),
        cols: calculateLast(currentIndex.cols, newFirst.cols, last.value.cols, numItemsInViewport.value.cols, d_numToleratedItems.value[1], true),
      }

      rangeChanged = newFirst.rows !== first.value.rows || newLast.rows !== last.value.rows || newFirst.cols !== first.value.cols || newLast.cols !== last.value.cols || isRangeChanged
      newScrollPos = { top: scrollTop, left: scrollLeft }
    }
  }
  else {
    const scrollPos = horizontal ? scrollLeft : scrollTop
    const isScrollDownOrRight = lastScrollPos.value <= scrollPos

    if (!props.appendOnly || (props.appendOnly && isScrollDownOrRight)) {
      const currentIndex = calculateCurrentIndex(scrollPos, (props.itemSize as any))
      const triggerIndex = calculateTriggerIndex(currentIndex, first.value, last.value, numItemsInViewport.value, d_numToleratedItems.value, isScrollDownOrRight)

      newFirst = calculateFirst(currentIndex, triggerIndex, first.value, last.value, numItemsInViewport.value, d_numToleratedItems.value, isScrollDownOrRight)
      newLast = calculateLast(currentIndex, newFirst, last.value, numItemsInViewport.value, d_numToleratedItems.value)
      rangeChanged = newFirst !== first.value || newLast !== last.value || isRangeChanged
      newScrollPos = scrollPos
    }
  }

  return {
    first: newFirst,
    last: newLast,
    isRangeChanged: rangeChanged,
    scrollPos: newScrollPos,
  }
}

function onScrollChange(event: any) {
  // NB: destructured members renamed — `first`/`last` would shadow the
  // top-level refs (the write-backs below target the refs), `isRangeChanged`
  // the top-level closure, and `lazyLoadState` the closure the persist-write
  // at the end targets.
  const { first: currentFirst, last: currentLast, isRangeChanged: rangeChanged, scrollPos } = onScrollPositionChange(event)

  if (rangeChanged) {
    const newState = { first: currentFirst, last: currentLast }

    setContentPosition(newState)

    first.value = currentFirst
    last.value = currentLast
    lastScrollPos.value = scrollPos

    emit('scroll-index-change', newState)

    if (props.lazy && isPageChanged(currentFirst)) {
      const newLazyLoadState = {
        first: props.step
          ? Math.min(getPageByFirst(currentFirst) * props.step, (props.items?.length || 0) - props.step)
          : currentFirst,
        last: Math.min(props.step
          ? (getPageByFirst(currentFirst) + 1) * props.step
          : currentLast, props.items?.length || 0),
      }
      const isLazyStateChanged = lazyLoadState.first !== newLazyLoadState.first || lazyLoadState.last !== newLazyLoadState.last

      isLazyStateChanged && emit('lazy-load', newLazyLoadState)
      lazyLoadState = newLazyLoadState
    }
  }
}

function onScroll(event: any) {
  emit('scroll', event)

  if (props.delay) {
    if (scrollTimeout) {
      clearTimeout(scrollTimeout)
    }

    if (isPageChanged()) {
      if (!d_loading.value && props.showLoader) {
        // NB: the destructured `isRangeChanged` intentionally shadows the
        // top-level closure — the original also used a bare local here and
        // never reads `this.isRangeChanged` inside this function.
        const { isRangeChanged } = onScrollPositionChange(event)
        const changed = isRangeChanged || (props.step
          ? isPageChanged()
          : false)

        changed && (d_loading.value = true)
      }

      scrollTimeout = setTimeout(() => {
        onScrollChange(event)

        if (d_loading.value && props.showLoader && (!props.lazy || props.loading === undefined)) {
          d_loading.value = false
          page.value = getPageByFirst()
        }
      }, props.delay)
    }
  }
  else {
    onScrollChange(event)
  }
}

function onResize() {
  if (resizeTimeout) {
    clearTimeout(resizeTimeout)
  }

  resizeTimeout = setTimeout(() => {
    if (isVisible(element)) {
      const both = isBoth()
      const vertical = isVertical()
      const horizontal = isHorizontal()
      const [width, height] = [
        getWidth(element),
        getHeight(element),
      ]
      const [isDiffWidth, isDiffHeight] = [width !== defaultWidth, height !== defaultHeight]
      const reinit = both
        ? isDiffWidth || isDiffHeight
        : horizontal
          ? isDiffWidth
          : vertical ? isDiffHeight : false

      if (reinit) {
        d_numToleratedItems.value = props.numToleratedItems
        defaultWidth = width
        defaultHeight = height
        defaultContentWidth = getWidth(content)
        defaultContentHeight = getHeight(content)

        init()
      }
    }
  }, props.resizeDelay)
}

function bindResizeListener() {
  if (!resizeListener) {
    // NB: `.bind(this)` dropped — the closure function is already bound.
    resizeListener = onResize

    window.addEventListener('resize', resizeListener)
    window.addEventListener('orientationchange', resizeListener)

    resizeObserver = new ResizeObserver(() => {
      onResize()
    })
    resizeObserver.observe(element)
  }
}

function unbindResizeListener() {
  if (resizeListener) {
    window.removeEventListener('resize', resizeListener)
    window.removeEventListener('orientationchange', resizeListener)
    resizeListener = null
  }

  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
}

function getOptions(renderedIndex: any) {
  const count = (props.items || []).length
  const index = isBoth()
    ? first.value.rows + renderedIndex
    : first.value + renderedIndex

  return {
    index,
    count,
    first: index === 0,
    last: index === count - 1,
    even: index % 2 === 0,
    odd: index % 2 !== 0,
  }
}

function getLoaderOptions(index: any, extOptions?: any) {
  const count = loaderArr.value.length

  return {
    index,
    count,
    first: index === 0,
    last: index === count - 1,
    even: index % 2 === 0,
    odd: index % 2 !== 0,
    ...extOptions,
  }
}

// NB: parameter renamed from the original's `first` — it would shadow the
// top-level `first` ref (the `??` fallback below reads the ref).
function getPageByFirst(firstIndex?: any) {
  return Math.floor(((firstIndex ?? first.value) + d_numToleratedItems.value * 4) / (props.step || 1))
}

// NB: parameter renamed from the original's `first` (shadow — see
// getPageByFirst).
function isPageChanged(firstIndex?: any) {
  return props.step && !props.lazy
    ? page.value !== getPageByFirst(firstIndex ?? first.value)
    : true
}

function setContentEl(el: any) {
  content = el || content || findSingle(element, '[data-pc-section="content"]')
}

function elementRef(el: any) {
  element = el
}

function contentRef(el: any) {
  content = el
}

// NB: the template's loader-slot call reads `d_numItemsInViewport` — an
// identifier that exists in NEITHER the original nor the converted component
// (the data field is `numItemsInViewport`); it resolves to undefined in both
// versions, so the both-orientation loader path throws identically (latent
// upstream bug, kept verbatim per faithful-conversion policy).

Object.assign(exposed, {
  scrollTo,
  scrollToIndex,
  scrollInView,
  getRenderedRange,
  getOptions,
  getLoaderOptions,
  contentRef,
})
</script>

<template>
  <template v-if="!disabled">
    <div :ref="elementRef" :class="containerClass" :tabindex="tabindex" :style="style" v-bind="base.ptmi('root')" @scroll="onScroll">
      <slot
        name="content"
        :style-class="contentClass"
        :items="loadedItems"
        :get-item-options="getOptions"
        :loading="d_loading"
        :get-loader-options="getLoaderOptions"
        :item-size="itemSize"
        :rows="loadedRows"
        :columns="loadedColumns"
        :content-ref="contentRef"
        :spacer-style="spacerStyle"
        :content-style="contentStyle"
        :vertical="isVertical()"
        :horizontal="isHorizontal()"
        :both="isBoth()"
      >
        <div :ref="contentRef" :class="contentClass" :style="contentStyle" v-bind="base.ptm('content')">
          <template v-for="(item, index) of loadedItems" :key="index">
            <slot name="item" :item="item" :options="getOptions(index)" />
          </template>
        </div>
      </slot>
      <div v-if="showSpacer" class="p-virtualscroller-spacer" :style="spacerStyle" v-bind="base.ptm('spacer')" />
      <div v-if="!loaderDisabled && showLoader && d_loading" :class="loaderClass" v-bind="base.ptm('loader')">
        <template v-if="$slots && $slots.loader">
          <template v-for="(_, index) of loaderArr" :key="index">
            <slot name="loader" :options="getLoaderOptions(index, isBoth() && { numCols: d_numItemsInViewport.cols })" />
          </template>
        </template>
        <slot name="loadingicon">
          <SpinnerIcon spin class="p-virtualscroller-loading-icon" v-bind="base.ptm('loadingIcon')" />
        </slot>
      </div>
    </div>
  </template>
  <template v-else>
    <slot />
    <slot name="content" :items="items" :rows="items" :columns="loadedColumns" />
  </template>
</template>
