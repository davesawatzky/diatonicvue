<script setup lang="ts">
import type { HintedString } from '@diatonicvue/core'
import type { MenuItem } from 'diatonicvue/menuitem'
import type { ComponentPublicInstance, PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { ConnectedOverlayScrollHandler } from '@diatonicvue/core/utils'
import { absolutePosition, addStyle, findSingle, focus, getOuterWidth, isTouchDevice } from 'diatonicuix/utils/dom'
import { findLastIndex, isEmpty, isNotEmpty, isPrintableCharacter, resolve } from 'diatonicuix/utils/object'
import { ZIndex } from 'diatonicuix/utils/zindex'
import OverlayEventBus from 'diatonicvue/overlayeventbus'
import Portal from 'diatonicvue/portal'
import TieredMenuStyle from 'diatonicvue/tieredmenu/style'
import { computed, onBeforeUnmount, onMounted, provide, reactive, ref, watch } from 'vue'
import TieredMenuSub from './TieredMenuSub.vue'

// Payload emitted by TieredMenuSub (item-click/item-mouseenter/item-mousemove).
interface TieredMenuItemEvent {
  originalEvent: Event
  processedItem: TieredMenuProcessedItem
  isFocus?: boolean
}

defineOptions({
  name: 'TieredMenu',
  inheritAttrs: false,
})

// Props verbatim from BaseTieredMenu.vue (<script setup> has no props
// inheritance).
const props = defineProps({
  ...baseComponentProps,
  popup: {
    type: Boolean,
    default: false,
  },
  model: {
    type: Array as PropType<MenuItem[]>,
    default: null,
  },
  appendTo: {
    type: [String, Object] as PropType<HintedString<'body' | 'self'> | HTMLElement>,
    default: 'body',
  },
  breakpoint: {
    type: String,
    default: '960px',
  },
  autoZIndex: {
    type: Boolean,
    default: true,
  },
  baseZIndex: {
    type: Number,
    default: 0,
  },
  disabled: {
    type: Boolean,
    default: false,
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
  'before-show',
  'before-hide',
  'hide',
  'show',
])

// The original's root-level custom options — non-reactive instance
// properties; per-instance closure lets mirror them (BlockUI `mask`
// precedent).
let outsideClickListener: ((event: Event) => void) | null = null
let matchMediaListener: (() => void) | null = null
let scrollHandler: ConnectedOverlayScrollHandler | null = null
let resizeListener: ((event: Event) => void) | null = null
let target: HTMLElement | null = null
let container: HTMLElement | null = null
let menubar: HTMLElement | null | undefined = null
let searchTimeout: ReturnType<typeof setTimeout> | null = null
let searchValue: string | null = null
// `relatedTarget` is declared NOWHERE in the original (written in show(),
// read in hide()) — undeclared instance property → closure let (DeferredContent
// precedent).
let relatedTarget: EventTarget | null = null

// Mirrors the original's `data()`. `visible` reads the `popup` prop at init.
// NB: `focusedItemInfo`'s `level` is optional — onArrowLeftKey reassigns it
// WITHOUT the `level` key (original quirk; downstream `level !== 0` checks
// then read undefined).
const focused = ref(false)
const focusedItemInfo = ref<{ index: number, level?: number, parentKey: string }>({ index: -1, level: 0, parentKey: '' })
const activeItemPath = ref<TieredMenuProcessedItem[]>([])
const visible = ref(!props.popup)
const submenuVisible = ref(false)
const dirty = ref(false)
const query = ref<MediaQueryList | null>(null)
const queryMatches = ref(false)

// $data/$params.state surface — original data() key order (7a rule).
const state = reactive({
  focused,
  focusedItemInfo,
  activeItemPath,
  visible,
  submenuVisible,
  dirty,
  query,
  queryMatches,
})

// Ref-channel + d.ts surface: SplitButton reads `menu.visible` through the
// component ref and calls `menu.toggle`/`menu.hide` (the d.ts
// TieredMenuMethods surface); TieredMenuStyle's root class reads
// `instance.queryMatches`. Function declarations hoist — referenced here
// regardless of textual position.
const exposed: Record<string, unknown> = {
  visible,
  toggle,
  show,
  hide,
  queryMatches,
}

const base = useBaseComponent(props, {
  style: TieredMenuStyle,
  exposed,
  state,
})

const processedItems = computed(() => createProcessedItems(props.model || []))

const visibleItems = computed(() => {
  const processedItem = activeItemPath.value.find(p => p.key === focusedItemInfo.value.parentKey)

  return processedItem ? processedItem.items : processedItems.value
})

const focusedItemId = computed(() => {
  return focusedItemInfo.value.index !== -1
    ? `${base.$id.value}${isNotEmpty(focusedItemInfo.value.parentKey)
      ? `_${focusedItemInfo.value.parentKey}`
      : ''}_${focusedItemInfo.value.index}`
    : null
})

watch(activeItemPath, (newPath) => {
  if (!props.popup) {
    if (isNotEmpty(newPath)) {
      bindOutsideClickListener()
      bindResizeListener()
    }
    else {
      unbindOutsideClickListener()
      unbindResizeListener()
    }
  }
})

onMounted(() => {
  bindMatchMediaListener()
})

onBeforeUnmount(() => {
  unbindOutsideClickListener()
  unbindResizeListener()
  unbindMatchMediaListener()

  if (scrollHandler) {
    scrollHandler.destroy()
    scrollHandler = null
  }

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

// Dead in the original too (never called, not in the template, not in the
// d.ts) — kept for API parity (7b dead-binding rule).
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
function isItemGroup(item: MenuItem) {
  return isNotEmpty(getItemProp(item, 'items'))
}

function isItemSeparator(item: MenuItem) {
  return getItemProp(item, 'separator')
}

function getProccessedItemLabel(processedItem: TieredMenuProcessedItem) {
  return processedItem
    ? getItemLabel(processedItem.item)
    : undefined
}

function isProccessedItemGroup(processedItem: TieredMenuProcessedItem) {
  return processedItem && isNotEmpty(processedItem.items)
}

function toggle(event: Event) {
  visible.value
    ? hide(event, true)
    : show(event)
}

function show(event?: Event, isFocus?: boolean) {
  if (props.popup) {
    emit('before-show')
    visible.value = true
    // The popup branch only runs for callers that pass an event (the
    // original reads currentTarget unguarded); currentTarget is the anchor
    // element and relatedTarget only exists on pointer/focus events.
    target = event!.currentTarget as HTMLElement | null
    relatedTarget = (event as MouseEvent).relatedTarget || null
  }

  isFocus && focus(menubar!)
}

function hide(event?: Event, isFocus?: boolean) {
  if (props.popup) {
    emit('before-hide')
    visible.value = false
  }

  activeItemPath.value = []
  focusedItemInfo.value = { index: -1, level: 0, parentKey: '' }

  // relatedTarget/target/menubar are focusable elements at runtime.
  isFocus && focus((relatedTarget || target || menubar) as HTMLElement)
  dirty.value = false
  target = null
}

function onFocus(event: Event) {
  focused.value = true

  if (!props.popup) {
    focusedItemInfo.value = focusedItemInfo.value.index !== -1
      ? focusedItemInfo.value
      : {
          index: findFirstFocusedItemIndex(),
          level: 0,
          parentKey: '',
        }
  }

  emit('focus', event)
}

function onBlur(event: Event) {
  focused.value = false
  focusedItemInfo.value = { index: -1, level: 0, parentKey: '' }
  searchValue = ''
  dirty.value = false
  emit('blur', event)
}

function onKeyDown(event: KeyboardEvent) {
  if (props.disabled) {
    event.preventDefault()

    return
  }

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

function onItemChange(event: TieredMenuItemEvent, type?: string) {
  const { processedItem, isFocus } = event

  if (isEmpty(processedItem))
    return

  const { index, key, level, parentKey, items } = processedItem
  const grouped = isNotEmpty(items)

  const activeItemPathNew = activeItemPath.value.filter(p => p.parentKey !== parentKey && p.parentKey !== key)

  if (grouped) {
    activeItemPathNew.push(processedItem)
    submenuVisible.value = true
  }

  focusedItemInfo.value = { index, level, parentKey }

  grouped && (dirty.value = true)
  isFocus && focus(menubar!)

  if (type === 'hover' && queryMatches.value) {
    return
  }

  activeItemPath.value = activeItemPathNew
}

function onOverlayClick(event: Event) {
  OverlayEventBus.emit('overlay-click', {
    originalEvent: event,
    target,
  })
}

function onItemClick(event: TieredMenuItemEvent) {
  const { originalEvent, processedItem } = event
  const grouped = isProccessedItemGroup(processedItem)
  const root = isEmpty(processedItem.parent)
  const selected = isSelected(processedItem)

  if (selected) {
    const { index, key, level, parentKey } = processedItem

    activeItemPath.value = activeItemPath.value.filter(p => key !== p.key && key.startsWith(p.key))
    focusedItemInfo.value = { index, level, parentKey }

    dirty.value = !root
    focus(menubar!)
  }
  else {
    if (grouped) {
      onItemChange(event)
    }
    else {
      const rootProcessedItem = root
        ? processedItem
        : activeItemPath.value.find(p => p.parentKey === '')

      hide(originalEvent)
      changeFocusedItemIndex(originalEvent, rootProcessedItem
        ? rootProcessedItem.index
        : -1)

      focus(menubar!)
    }
  }
}

function onItemMouseEnter(event: TieredMenuItemEvent) {
  if (dirty.value) {
    onItemChange(event, 'hover')
  }
}

function onItemMouseMove(event: TieredMenuItemEvent) {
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

    props.popup && hide(event, true)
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
    // NB: verbatim quirk — the original reassigns focusedItemInfo WITHOUT the
    // `level` key here (downstream `level !== 0` checks read undefined).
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
    const element = findSingle(menubar!, `li[id="${`${focusedItemId.value}`}"]`) as HTMLElement
    const anchorElement = element && (findSingle(element, '[data-pc-section="itemlink"]') as HTMLElement)

    anchorElement
      ? anchorElement.click()
      : element && element.click()

    if (!props.popup) {
      const processedItem = visibleItems.value[focusedItemInfo.value.index]
      const grouped = isProccessedItemGroup(processedItem)

      !grouped && (focusedItemInfo.value.index = findFirstFocusedItemIndex())
    }
  }

  event.preventDefault()
}

function onSpaceKey(event: KeyboardEvent) {
  onEnterKey(event)
}

function onEscapeKey(event: KeyboardEvent) {
  if (props.popup || focusedItemInfo.value.level !== 0) {
    const _focusedItemInfo = focusedItemInfo.value

    hide(event, false)
    focusedItemInfo.value = {
      index: Number(_focusedItemInfo.parentKey.split('_')[0]),
      level: 0,
      parentKey: '',
    }
    props.popup && focus(target!)
  }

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
  if (props.autoZIndex) {
    ZIndex.set('menu', el as HTMLElement, props.baseZIndex || base.hostInstance.$diatonicvue.config.zIndex.menu)
  }

  addStyle(el as HTMLElement, { position: 'absolute', top: '0' })
  alignOverlay()
  focus(menubar!)
  scrollInView()
}

function onAfterEnter() {
  bindOutsideClickListener()
  bindScrollListener()
  bindResizeListener()

  emit('show')
}

function onLeave() {
  unbindOutsideClickListener()
  unbindScrollListener()
  unbindResizeListener()

  emit('hide')
  container = null
  dirty.value = false
}

function onAfterLeave(el: Element) {
  if (props.autoZIndex) {
    ZIndex.clear(el as HTMLElement)
  }
}

function alignOverlay() {
  // Called from onEnter — the container ref is set by then (target may be
  // null in non-popup mode, exactly as the original passes it).
  absolutePosition(container!, target!)
  const targetWidth = getOuterWidth(target)

  if (targetWidth > getOuterWidth(container)) {
    container!.style.minWidth = `${getOuterWidth(target)}px`
  }
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: Event) => {
      // click targets are always nodes at runtime
      const clicked = event.target as Node | null
      const isOutsideContainer = container && !container.contains(clicked)
      const isOutsideTarget = props.popup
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

function bindScrollListener() {
  if (!scrollHandler) {
    // The handler registers the listener as a native scroll listener — it
    // always receives an Event.
    scrollHandler = new ConnectedOverlayScrollHandler(target, (event: Event) => {
      hide(event, true)
    })
  }

  scrollHandler.bindScrollListener()
}

function unbindScrollListener() {
  if (scrollHandler) {
    scrollHandler.unbindScrollListener()
  }
}

function bindResizeListener() {
  if (!resizeListener) {
    resizeListener = (event: Event) => {
      if (!isTouchDevice()) {
        hide(event, true)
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

function bindMatchMediaListener() {
  if (!matchMediaListener) {
    // NB: local renamed `query`→`mediaQuery` (Dock precedent) — the outer
    // `query` ref holds the MediaQueryList (the original's `this.query` data
    // field); a same-named local would shadow it.
    const mediaQuery = matchMedia(`(max-width: ${props.breakpoint})`)

    query.value = mediaQuery
    queryMatches.value = mediaQuery.matches

    matchMediaListener = () => {
      queryMatches.value = mediaQuery.matches
    }

    query.value.addEventListener('change', matchMediaListener)
  }
}

function unbindMatchMediaListener() {
  if (matchMediaListener) {
    // bindMatchMediaListener runs in onMounted and sets query first —
    // query is non-null whenever a listener was bound.
    query.value!.removeEventListener('change', matchMediaListener)
    matchMediaListener = null
  }
}

function isItemMatched(processedItem: TieredMenuProcessedItem) {
  return isValidItem(processedItem) && getProccessedItemLabel(processedItem)?.toLocaleLowerCase().startsWith(searchValue!.toLocaleLowerCase())
}

function isValidItem(processedItem: TieredMenuProcessedItem) {
  return !!processedItem && !isItemDisabled(processedItem.item) && !isItemSeparator(processedItem.item) && isItemVisible(processedItem.item)
}

function isValidSelectedItem(processedItem: TieredMenuProcessedItem) {
  return isValidItem(processedItem) && isSelected(processedItem)
}

function isSelected(processedItem: TieredMenuProcessedItem) {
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

function changeFocusedItemIndex(event: Event | TieredMenuItemEvent, index: number) {
  if (focusedItemInfo.value.index !== index) {
    focusedItemInfo.value.index = index
    scrollInView()
  }
}

function scrollInView(index = -1) {
  const id = index !== -1
    ? `${base.$id.value}_${index}`
    : focusedItemId.value
  const element = findSingle(menubar!, `li[id="${id}"]`)

  if (element) {
    element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' })
  }
}

function createProcessedItems(items: MenuItem[] | undefined, level = 0, parent: Record<string, never> | TieredMenuProcessedItem = {}, parentKey = '') {
  const processedItemsList: TieredMenuProcessedItem[] = []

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
    } as TieredMenuProcessedItem

    newItem.items = createProcessedItems(item.items, level + 1, newItem, key)
    processedItemsList.push(newItem)
  })

  return processedItemsList
}

function containerRef(el: Element | ComponentPublicInstance | null) {
  // :ref on a <div> — an element at runtime, never a component instance
  container = el as HTMLElement | null
}

function menubarRef(el: Element | ComponentPublicInstance | null) {
  // :ref on <TieredMenuSub> — a component instance at runtime; $el is its
  // root <ul> (the original's `this.$refs.menubar.$el`).
  menubar = el ? (el as ComponentPublicInstance).$el : undefined
}

// Provide $pcTieredMenu and $parentInstance (mirroring BaseTieredMenu's
// provide topology)
provide('$pcTieredMenu', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<script lang="ts">
// TieredMenuProcessedItem — the processed-item shape built by
// createProcessedItems in <script setup> above. Exported from this plain
// <script> block (module scope — Toast/Editor precedent) so TieredMenuSub.vue
// can type-import it; deliberately NOT in TieredMenu.ts, because the .ts files
// are the public types surface (generate-dts emits a .d.ts per .ts and
// typedoc documents every export — apidoc parity gate). MenuItem is NOT
// re-imported here: both blocks share module scope (a duplicate import across
// them is TS2300), and import/first flags imports in this block — its
// --fix "reorder to top" rewrites corrupt the SFC (truncate <script setup>),
// so the import lives in <script setup> only (probe-verified).

export interface TieredMenuProcessedItem {
  item: MenuItem
  index: number
  level: number
  key: string
  parent: Record<string, never> | TieredMenuProcessedItem
  parentKey: string
  items: TieredMenuProcessedItem[]
}
</script>

<template>
  <Portal :append-to="appendTo" :disabled="!popup">
    <transition name="p-anchored-overlay" v-bind="base.ptm('transition')" @enter="onEnter" @after-enter="onAfterEnter" @leave="onLeave" @after-leave="onAfterLeave">
      <div v-if="visible" :id="base.$id.value" :ref="containerRef" :class="base.cx('root')" v-bind="base.ptmi('root')" @click="onOverlayClick">
        <div v-if="$slots.start" :class="base.cx('start')" v-bind="base.ptm('start')">
          <slot name="start" />
        </div>
        <TieredMenuSub
          :id="`${base.$id.value}_list`"
          :ref="menubarRef"
          :class="base.cx('rootList')"
          :tabindex="!disabled ? tabindex : -1"
          role="menubar"
          :aria-label="ariaLabel"
          :aria-labelledby="ariaLabelledby"
          :aria-disabled="disabled || undefined"
          aria-orientation="vertical"
          :aria-activedescendant="focused ? focusedItemId : undefined"
          :menu-id="base.$id.value"
          :focused-item-id="focused ? focusedItemId : undefined"
          :items="processedItems"
          :templates="$slots"
          :active-item-path="activeItemPath"
          :level="0"
          :visible="submenuVisible"
          :pt="pt"
          :unstyled="unstyled"
          v-bind="base.ptm('rootList')"
          @focus="onFocus"
          @blur="onBlur"
          @keydown="onKeyDown"
          @item-click="onItemClick"
          @item-mouseenter="onItemMouseEnter"
          @item-mousemove="onItemMouseMove"
        />
        <div v-if="$slots.end" :class="base.cx('end')" v-bind="base.ptm('end')">
          <slot name="end" />
        </div>
      </div>
    </transition>
  </Portal>
</template>
