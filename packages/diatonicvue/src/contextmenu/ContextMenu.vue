<script setup lang="ts">
import type { HintedString } from '@diatonicvue/core'
import type { MenuItem } from 'diatonicvue/menuitem'
import type { ComponentPublicInstance, PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { addStyle, findSingle, focus, getHiddenElementOuterHeight, getHiddenElementOuterWidth, getViewport, isTouchDevice } from 'diatonicuix/utils/dom'
import { findLastIndex, isEmpty, isNotEmpty, isPrintableCharacter, resolve } from 'diatonicuix/utils/object'
import { ZIndex } from 'diatonicuix/utils/zindex'
import ContextMenuStyle from 'diatonicvue/contextmenu/style'
import Portal from 'diatonicvue/portal'
import { computed, onBeforeUnmount, onMounted, provide, reactive, ref, watch } from 'vue'
import ContextMenuSub from './ContextMenuSub.vue'

// Payload emitted by ContextMenuSub (item-click/item-mouseenter/item-mousemove).
interface ContextMenuItemEvent {
  originalEvent: Event
  processedItem: ContextMenuProcessedItem
  isFocus?: boolean
}

defineOptions({
  name: 'ContextMenu',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseContextMenu.vue props (verbatim — <script setup> has no props inheritance)
  model: {
    type: Array as PropType<MenuItem[]>,
    default: null,
  },
  appendTo: {
    type: [String, Object] as PropType<HintedString<'body' | 'self'> | HTMLElement>,
    default: 'body',
  },
  autoZIndex: {
    type: Boolean,
    default: true,
  },
  baseZIndex: {
    type: Number,
    default: 0,
  },
  global: {
    type: Boolean,
    default: false,
  },
  breakpoint: {
    type: String,
    default: '960px',
  },
  tabindex: {
    type: Number,
    default: 0,
  },
  ariaLabelledby: {
    type: String,
    default: null,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
})

const emit = defineEmits([
  'focus',
  'blur',
  'show',
  'hide',
  'before-show',
  'before-hide',
])

// Mirrors the original's `data()` state. The reactive mirror backs the
// facade's `$data` (ContextMenu.d.ts declares ContextMenuState { id,
// focused, focusedItemInfo, activeItemPath, visible, submenuVisible } —
// `id` excluded because the original $data never carried it; the facade
// exposes `$id` separately). `query`/`queryMatches` are internal-only
// (not in ContextMenuState): `query` becomes a closure let (a
// MediaQueryList, never read from the template) and `queryMatches` stays
// a top-level ref because ContextMenuStyle's root class map reads
// `instance.queryMatches` through the facade.
const focused = ref(false)
// `level` is optional: onArrowLeftKey/onArrowRightKey intentionally omit it
// (verbatim — see the assignment-site comments below).
const focusedItemInfo = ref<{ index: number, level?: number, parentKey: string }>({ index: -1, level: 0, parentKey: '' })
const activeItemPath = ref<ContextMenuProcessedItem[]>([])
const visible = ref(false)
const submenuVisible = ref(false)
const queryMatches = ref(false)
const state = reactive({
  focused,
  focusedItemInfo,
  activeItemPath,
  visible,
  submenuVisible,
})

// The original's mutable instance fields (root-level custom options) →
// closure lets. `container`/`list` are set through the containerRef/
// listRef template refs; `target`/`pageX`/`pageY` through show().
let target: HTMLElement | null = null
let outsideClickListener: ((event: Event) => void) | null = null
let resizeListener: (() => void) | null = null
let documentContextMenuListener: ((event: MouseEvent) => void) | null = null
let matchMediaListener: (() => void) | null = null
let pageX: number | null = null
let pageY: number | null = null
let container: HTMLElement | null = null
let list: HTMLElement | null | undefined = null
// Fields assigned but never declared in the original (implicit non-reactive
// instance fields) → closure lets. `searchValue` starts undefined (the
// original reads `this.searchValue || ''`), `searchTimeout` is a timer id.
let searchValue: string
let searchTimeout: ReturnType<typeof setTimeout> | null = null
// MediaQueryList handle (reactive data in the original; only read from JS
// in unbindMatchMediaListener) → closure let.
let query: MediaQueryList | null = null
// `this.popup` in onArrowUpKey/onEscapeKey — undeclared in the original
// (no such prop/data/custom option on ContextMenu/BaseContextMenu/
// BaseComponent; a TieredMenu copy-paste leftover) → reads undefined.
// Mirrored as a closure let for byte fidelity of the reads.
let popup: undefined

// Ref-channel + d.ts surface (ContextMenu.d.ts ContextMenuMethods:
// toggle/show/hide) + ContextMenuStyle's root class map (reads
// `instance.queryMatches` through the caller's facade — Dialog `maximized`
// precedent). VTU reads `exposed` before setupState, so ContextMenu.spec
// spies through `wrapper.vm.$.exposed` — the same surface production refs
// see. Function declarations hoist — referenced here regardless of textual
// position.
const exposed: Record<string, unknown> = {
  queryMatches,
  toggle,
  show,
  hide,
}

const base = useBaseComponent(props, {
  style: ContextMenuStyle,
  state,
  exposed,
})

// Provide topology mirrors BaseContextMenu's provide() ($pcContextMenu/
// $parentInstance: this) via the hostInstance facade.
provide('$pcContextMenu', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { $id } = base

const processedItems = computed(() => createProcessedItems(props.model || []))

const visibleItems = computed(() => {
  const processedItem = activeItemPath.value.find(p => p.key === focusedItemInfo.value.parentKey)

  return processedItem ? processedItem.items : processedItems.value
})

const focusedItemIdx = computed(() => {
  return focusedItemInfo.value.index !== -1
    ? `${$id.value}${isNotEmpty(focusedItemInfo.value.parentKey)
      ? `_${focusedItemInfo.value.parentKey}`
      : ''}_${focusedItemInfo.value.index}`
    : null
})

watch(activeItemPath, (newPath) => {
  if (isNotEmpty(newPath)) {
    bindOutsideClickListener()
    bindResizeListener()
  }
  else if (!visible.value) {
    unbindOutsideClickListener()
    unbindResizeListener()
  }
})

onMounted(() => {
  bindMatchMediaListener()

  if (props.global) {
    bindDocumentContextMenuListener()
  }
})

onBeforeUnmount(() => {
  unbindResizeListener()
  unbindOutsideClickListener()
  unbindDocumentContextMenuListener()
  unbindMatchMediaListener()

  if (container && props.autoZIndex) {
    ZIndex.clear(container)
  }

  target = null
  container = null
})

function getItemProp(item: MenuItem, name: string) {
  return item
    ? resolve(item[name])
    : undefined
}

function getItemLabel(item: MenuItem) {
  return getItemProp(item, 'label')
}

function isItemDisabled(item: MenuItem) {
  return getItemProp(item, 'disabled')
}

function isItemVisible(item: MenuItem) {
  return getItemProp(item, 'visible') !== false
}

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- isItemGroup kept for API parity (public method on the original; not read internally)
function isItemGroup(item: MenuItem) {
  return isNotEmpty(getItemProp(item, 'items'))
}

function isItemSeparator(item: MenuItem) {
  return getItemProp(item, 'separator')
}

function getProccessedItemLabel(processedItem: ContextMenuProcessedItem) {
  return processedItem
    ? getItemLabel(processedItem.item)
    : undefined
}

function isProccessedItemGroup(processedItem: ContextMenuProcessedItem) {
  return processedItem && isNotEmpty(processedItem.items)
}

// Not referenced from the template — driven through the ref channel above
// (ContextMenu.d.ts ContextMenuMethods).
function toggle(event: MouseEvent) {
  visible.value
    ? hide()
    : show(event)
}

function show(event: MouseEvent) {
  emit('before-show')
  activeItemPath.value = []
  focusedItemInfo.value = { index: -1, level: 0, parentKey: '' }
  focus(list!)

  pageX = event.pageX
  pageY = event.pageY
  visible.value
    ? position()
    : (visible.value = true)

  event.stopPropagation()
  event.preventDefault()
}

function hide() {
  emit('before-hide')
  visible.value = false
  activeItemPath.value = []
  focusedItemInfo.value = { index: -1, level: 0, parentKey: '' }
}

function onFocus(event: Event) {
  focused.value = true
  focusedItemInfo.value = focusedItemInfo.value.index !== -1
    ? focusedItemInfo.value
    : { index: -1, level: 0, parentKey: '' }
  emit('focus', event)
}

function onBlur(event: Event) {
  focused.value = false
  focusedItemInfo.value = { index: -1, level: 0, parentKey: '' }
  searchValue = ''
  emit('blur', event)
}

function onKeyDown(event: KeyboardEvent) {
  const metaKey = event.metaKey || event.ctrlKey

  switch (event.code) {
    case 'ArrowDown':
      onArrowDownKey(event)
      break

    case 'ArrowUp':
      onArrowUpKey(event)
      break

    case 'ArrowLeft':
      onArrowLeftKey(event)
      break

    case 'ArrowRight':
      onArrowRightKey(event)
      break

    case 'Home':
      onHomeKey(event)
      break

    case 'End':
      onEndKey(event)
      break

    case 'Space':
      onSpaceKey(event)
      break

    case 'Enter':
    case 'NumpadEnter':
      onEnterKey(event)
      break

    case 'Escape':
      onEscapeKey(event)
      break

    case 'Tab':
      onTabKey(event)
      break

    case 'PageDown':
    case 'PageUp':
    case 'Backspace':
    case 'ShiftLeft':
    case 'ShiftRight':
      // NOOP
      break

    default:
      if (!metaKey && isPrintableCharacter(event.key)) {
        searchItems(event, event.key)
      }

      break
  }
}

function onItemChange(event: ContextMenuItemEvent, type?: string) {
  const { processedItem, isFocus } = event

  if (isEmpty(processedItem))
    return

  const { index, key, level, parentKey, items } = processedItem
  const grouped = isNotEmpty(items)
  // Local renamed from the original's `activeItemPath` — in `<script setup>`
  // a same-named local TDZ-shadows the outer ref on the right-hand side
  // (6c rule).
  const newItemPath = activeItemPath.value.filter(p => p.parentKey !== parentKey && p.parentKey !== key)

  if (grouped) {
    newItemPath.push(processedItem)
    submenuVisible.value = true
  }

  focusedItemInfo.value = { index, level, parentKey }

  isFocus && focus(list!)

  if (type === 'hover' && queryMatches.value) {
    return
  }

  activeItemPath.value = newItemPath
}

function onItemClick(event: ContextMenuItemEvent) {
  const { processedItem } = event
  const grouped = isProccessedItemGroup(processedItem)
  const selected = isSelected(processedItem)

  if (selected) {
    const { index, key, level, parentKey } = processedItem

    activeItemPath.value = activeItemPath.value.filter(p => key !== p.key && key.startsWith(p.key))
    focusedItemInfo.value = { index, level, parentKey }

    focus(list!)
  }
  else {
    grouped
      ? onItemChange(event)
      : hide()
  }
}

function onItemMouseEnter(event: ContextMenuItemEvent) {
  onItemChange(event, 'hover')
}

function onItemMouseMove(event: ContextMenuItemEvent) {
  if (focused.value) {
    changeFocusedItemIndex(event, event.processedItem.index)
  }
}

function onArrowDownKey(event: KeyboardEvent) {
  const itemIndex = focusedItemInfo.value.index !== -1
    ? findNextItemIndex(focusedItemInfo.value.index)
    : findFirstFocusedItemIndex()

  changeFocusedItemIndex(event, itemIndex)
  event.preventDefault()
}

function onArrowUpKey(event: KeyboardEvent) {
  if (event.altKey) {
    if (focusedItemInfo.value.index !== -1) {
      const processedItem = visibleItems.value[focusedItemInfo.value.index]
      const grouped = isProccessedItemGroup(processedItem)

      !grouped && onItemChange({ originalEvent: event, processedItem })
    }

    popup && hide()
    event.preventDefault()
  }
  else {
    const itemIndex = focusedItemInfo.value.index !== -1
      ? findPrevItemIndex(focusedItemInfo.value.index)
      : findLastFocusedItemIndex()

    changeFocusedItemIndex(event, itemIndex)
    event.preventDefault()
  }
}

function onArrowLeftKey(event: KeyboardEvent) {
  const processedItem = visibleItems.value[focusedItemInfo.value.index]
  const parentItem = activeItemPath.value.find(p => p.key === processedItem.parentKey)
  const root = isEmpty(processedItem.parent)

  if (!root) {
    focusedItemInfo.value = {
      index: -1,
      parentKey: parentItem ? parentItem.parentKey : '',
    }
    searchValue = ''
    onArrowDownKey(event)
  }

  activeItemPath.value = activeItemPath.value.filter(p => p.parentKey !== focusedItemInfo.value.parentKey)

  event.preventDefault()
}

function onArrowRightKey(event: KeyboardEvent) {
  const processedItem = visibleItems.value[focusedItemInfo.value.index]
  const grouped = isProccessedItemGroup(processedItem)

  if (grouped) {
    onItemChange({ originalEvent: event, processedItem })
    // Verbatim: the original omits `level` here (object shape differs from
    // the other focusedItemInfo assignments).
    focusedItemInfo.value = { index: -1, parentKey: processedItem.key }
    searchValue = ''
    onArrowDownKey(event)
  }

  event.preventDefault()
}

function onHomeKey(event: KeyboardEvent) {
  changeFocusedItemIndex(event, findFirstItemIndex())
  event.preventDefault()
}

function onEndKey(event: KeyboardEvent) {
  changeFocusedItemIndex(event, findLastItemIndex())
  event.preventDefault()
}

function onEnterKey(event: KeyboardEvent) {
  if (focusedItemInfo.value.index !== -1) {
    const element = findSingle(list!, `li[id="${`${focusedItemIdx.value}`}"]`) as HTMLElement
    const anchorElement = element && (findSingle(element, '[data-pc-section="itemlink"]') as HTMLElement)

    anchorElement
      ? anchorElement.click()
      : element && element.click()
    const processedItem = visibleItems.value[focusedItemInfo.value.index]
    const grouped = isProccessedItemGroup(processedItem)

    !grouped && (focusedItemInfo.value.index = findFirstFocusedItemIndex())
  }

  event.preventDefault()
}

function onSpaceKey(event: KeyboardEvent) {
  onEnterKey(event)
}

function onEscapeKey(event: KeyboardEvent) {
  hide()
  !popup && (focusedItemInfo.value.index = findFirstFocusedItemIndex())

  event.preventDefault()
}

function onTabKey(event: KeyboardEvent) {
  if (focusedItemInfo.value.index !== -1) {
    const processedItem = visibleItems.value[focusedItemInfo.value.index]
    const grouped = isProccessedItemGroup(processedItem)

    !grouped && onItemChange({ originalEvent: event, processedItem })
  }

  hide()
}

function onEnter(el: Element) {
  addStyle(el as HTMLElement, { position: 'absolute' })
  position()

  if (props.autoZIndex) {
    ZIndex.set('menu', el as HTMLElement, props.baseZIndex || base.hostInstance.$diatonicvue.config.zIndex.menu)
  }
}

function onAfterEnter() {
  bindOutsideClickListener()
  bindResizeListener()

  emit('show')
  focus(list!)
}

function onLeave() {
  emit('hide')
  container = null
}

function onAfterLeave(el: Element) {
  if (props.autoZIndex) {
    ZIndex.clear(el as HTMLElement)
  }

  unbindOutsideClickListener()
  unbindResizeListener()
}

function position() {
  // Called from show()/onEnter() — the pageX/pageY coords and the container
  // ref are set by then.
  let left = pageX! + 1
  let top = pageY! + 1
  const width = container!.offsetParent
    ? container!.offsetWidth
    : getHiddenElementOuterWidth(container!)
  const height = container!.offsetParent
    ? container!.offsetHeight
    : getHiddenElementOuterHeight(container!)
  const viewport = getViewport()
  const scrollTop = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0
  const scrollLeft = window.scrollX || document.documentElement.scrollLeft || document.body.scrollLeft || 0

  // flip
  if (left + width - scrollLeft > viewport.width) {
    left -= width
  }

  // flip
  if (top + height - scrollTop > viewport.height) {
    top -= height
  }

  // fit
  if (left < scrollLeft) {
    left = scrollLeft
  }

  // fit
  if (top < scrollTop) {
    top = scrollTop
  }

  container!.style.left = `${left}px`
  container!.style.top = `${top}px`
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: Event) => {
      // click targets are always nodes at runtime
      const clicked = event.target as Node | null
      const isOutsideContainer = container && !container.contains(clicked)
      const isOutsideTarget = visible.value
        ? !(target && (target === clicked || target.contains(clicked)))
        : true

      if (isOutsideContainer && isOutsideTarget) {
        hide()
      }
    }

    document.addEventListener('click', outsideClickListener, true)
  }
}

function unbindOutsideClickListener() {
  if (outsideClickListener) {
    document.removeEventListener('click', outsideClickListener, true)
    outsideClickListener = null
  }
}

function bindResizeListener() {
  if (!resizeListener) {
    resizeListener = () => {
      if (visible.value && !isTouchDevice()) {
        hide()
      }
    }

    window.addEventListener('resize', resizeListener)
  }
}

function unbindResizeListener() {
  if (resizeListener) {
    window.removeEventListener('resize', resizeListener)
    resizeListener = null
  }
}

function bindDocumentContextMenuListener() {
  if (!documentContextMenuListener) {
    documentContextMenuListener = (event: MouseEvent) => {
      event.button === 2 && show(event)
    }

    document.addEventListener('contextmenu', documentContextMenuListener)
  }
}

function unbindDocumentContextMenuListener() {
  if (documentContextMenuListener) {
    document.removeEventListener('contextmenu', documentContextMenuListener)
    documentContextMenuListener = null
  }
}

function bindMatchMediaListener() {
  if (!matchMediaListener) {
    // Local renamed from the original's `query` — a same-named local would
    // shadow the outer `query` closure let the handler writes to (6c rule).
    const mediaQuery = matchMedia(`(max-width: ${props.breakpoint})`)

    query = mediaQuery
    queryMatches.value = mediaQuery.matches

    matchMediaListener = () => {
      queryMatches.value = mediaQuery.matches
    }

    mediaQuery.addEventListener('change', matchMediaListener)
  }
}

function unbindMatchMediaListener() {
  if (matchMediaListener) {
    // bindMatchMediaListener runs in onMounted — query is set before unbind can run
    query!.removeEventListener('change', matchMediaListener)
    matchMediaListener = null
  }
}

function isItemMatched(processedItem: ContextMenuProcessedItem) {
  return isValidItem(processedItem) && getProccessedItemLabel(processedItem)?.toLocaleLowerCase().startsWith(searchValue.toLocaleLowerCase())
}

function isValidItem(processedItem: ContextMenuProcessedItem) {
  return !!processedItem && !isItemDisabled(processedItem.item) && !isItemSeparator(processedItem.item) && isItemVisible(processedItem.item)
}

function isValidSelectedItem(processedItem: ContextMenuProcessedItem) {
  return isValidItem(processedItem) && isSelected(processedItem)
}

function isSelected(processedItem: ContextMenuProcessedItem) {
  return activeItemPath.value.some(p => p.key === processedItem.key)
}

function findFirstItemIndex() {
  return visibleItems.value.findIndex(processedItem => isValidItem(processedItem))
}

function findLastItemIndex() {
  return findLastIndex(visibleItems.value, processedItem => isValidItem(processedItem))
}

function findNextItemIndex(index: number) {
  const matchedItemIndex = index < visibleItems.value.length - 1
    ? visibleItems.value.slice(index + 1).findIndex(processedItem => isValidItem(processedItem))
    : -1

  return matchedItemIndex > -1
    ? matchedItemIndex + index + 1
    : index
}

function findPrevItemIndex(index: number) {
  const matchedItemIndex = index > 0
    ? findLastIndex(visibleItems.value.slice(0, index), processedItem => isValidItem(processedItem))
    : -1

  return matchedItemIndex > -1
    ? matchedItemIndex
    : index
}

function findSelectedItemIndex() {
  return visibleItems.value.findIndex(processedItem => isValidSelectedItem(processedItem))
}

function findFirstFocusedItemIndex() {
  const selectedIndex = findSelectedItemIndex()

  return selectedIndex < 0
    ? findFirstItemIndex()
    : selectedIndex
}

function findLastFocusedItemIndex() {
  const selectedIndex = findSelectedItemIndex()

  return selectedIndex < 0
    ? findLastItemIndex()
    : selectedIndex
}

function searchItems(event: KeyboardEvent, char: string) {
  searchValue = (searchValue || '') + char

  let itemIndex = -1
  let matched = false

  if (focusedItemInfo.value.index !== -1) {
    itemIndex = visibleItems.value.slice(focusedItemInfo.value.index).findIndex(processedItem => isItemMatched(processedItem))
    itemIndex = itemIndex === -1
      ? visibleItems.value.slice(0, focusedItemInfo.value.index).findIndex(processedItem => isItemMatched(processedItem))
      : itemIndex + focusedItemInfo.value.index
  }
  else {
    itemIndex = visibleItems.value.findIndex(processedItem => isItemMatched(processedItem))
  }

  if (itemIndex !== -1) {
    matched = true
  }

  if (itemIndex === -1 && focusedItemInfo.value.index === -1) {
    itemIndex = findFirstFocusedItemIndex()
  }

  if (itemIndex !== -1) {
    changeFocusedItemIndex(event, itemIndex)
  }

  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }

  searchTimeout = setTimeout(() => {
    searchValue = ''
    searchTimeout = null
  }, 500)

  return matched
}

function changeFocusedItemIndex(event: KeyboardEvent | ContextMenuItemEvent, index: number) {
  if (focusedItemInfo.value.index !== index) {
    focusedItemInfo.value.index = index
    scrollInView()
  }
}

function scrollInView(index = -1) {
  const id = index !== -1
    ? `${$id.value}_${index}`
    : focusedItemIdx.value
  const element = findSingle(list!, `li[id="${id}"]`)

  if (element) {
    element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' })
  }
}

function createProcessedItems(items: MenuItem[] | undefined, level = 0, parent: Record<string, never> | ContextMenuProcessedItem = {}, parentKey = '') {
  const processedItems: ContextMenuProcessedItem[] = []

  items
  && items.forEach((item, index) => {
    const key = (parentKey !== ''
      ? `${parentKey}_`
      : '') + index
    const newItem = {
      item,
      index,
      level,
      key,
      parent,
      parentKey,
    } as ContextMenuProcessedItem

    newItem.items = createProcessedItems(item.items, level + 1, newItem, key)
    processedItems.push(newItem)
  })

  return processedItems
}

function containerRef(el: Element | ComponentPublicInstance | null) {
  // :ref on a <div> — an element at runtime, never a component instance
  container = el as HTMLElement | null
}

function listRef(el: Element | ComponentPublicInstance | null) {
  // :ref on <ContextMenuSub> — a component instance at runtime; $el is its
  // root <ul> (the original's `this.$refs.list.$el`).
  list = el ? (el as ComponentPublicInstance).$el : undefined
}
</script>

<script lang="ts">
// ContextMenuProcessedItem — the processed-item shape built by
// createProcessedItems in <script setup> above. Exported from this plain
// <script> block (module scope — Toast/Editor precedent) so ContextMenuSub.vue
// can type-import it; deliberately NOT in ContextMenu.ts, because the .ts files
// are the public types surface (generate-dts emits a .d.ts per .ts and
// typedoc documents every export — apidoc parity gate). MenuItem is NOT
// re-imported here: both blocks share module scope (a duplicate import across
// them is TS2300), and import/first flags imports in this block — its
// --fix "reorder to top" rewrites corrupt the SFC (truncate <script setup>),
// so the import lives in <script setup> only (probe-verified).

export interface ContextMenuProcessedItem {
  item: MenuItem
  index: number
  level: number
  key: string
  parent: Record<string, never> | ContextMenuProcessedItem
  parentKey: string
  items: ContextMenuProcessedItem[]
}
</script>

<template>
  <Portal :append-to="appendTo">
    <transition name="p-anchored-overlay" v-bind="base.ptm('transition')" @enter="onEnter" @after-enter="onAfterEnter" @leave="onLeave" @after-leave="onAfterLeave">
      <div v-if="visible" :ref="containerRef" :class="base.cx('root')" v-bind="base.ptmi('root')">
        <ContextMenuSub
          :id="`${$id}_list`"
          :ref="listRef"
          :class="base.cx('rootList')"
          role="menubar"
          :root="true"
          :tabindex="tabindex"
          aria-orientation="vertical"
          :aria-activedescendant="focused ? focusedItemIdx : undefined"
          :menu-id="$id"
          :focused-item-id="focused ? (focusedItemIdx ?? undefined) : undefined"
          :items="processedItems"
          :templates="$slots"
          :active-item-path="activeItemPath"
          :aria-labelledby="ariaLabelledby"
          :aria-label="ariaLabel"
          :level="0"
          :visible="submenuVisible"
          :pt="pt"
          :unstyled="unstyled"
          @focus="onFocus"
          @blur="onBlur"
          @keydown="onKeyDown"
          @item-click="onItemClick"
          @item-mouseenter="onItemMouseEnter"
          @item-mousemove="onItemMouseMove"
        />
      </div>
    </transition>
  </Portal>
</template>
