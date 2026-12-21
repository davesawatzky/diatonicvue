<script setup lang="ts">
import type { MenuItem } from 'diatonicvue/menuitem'
import type { ComponentPublicInstance, PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import BarsIcon from '@diatonicvue/icons/bars'
import { findSingle, focus, isTouchDevice } from 'diatonicuix/utils/dom'
import { findLastIndex, isEmpty, isNotEmpty, isPrintableCharacter, resolve } from 'diatonicuix/utils/object'
import { ZIndex } from 'diatonicuix/utils/zindex'
import MegaMenuStyle from 'diatonicvue/megamenu/style'
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import MegaMenuSub from './MegaMenuSub.vue'

// Payload emitted by MegaMenuSub (item-click/item-mouseenter).
interface MegaMenuItemEvent {
  originalEvent: Event
  processedItem: MegaMenuProcessedItem
  isFocus?: boolean
}

defineOptions({
  name: 'MegaMenu',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseMegaMenu.vue props (verbatim — <script setup> has no props inheritance)
  model: {
    type: Array as PropType<MenuItem[]>,
    default: null,
  },
  orientation: {
    type: String,
    default: 'horizontal',
  },
  breakpoint: {
    type: String,
    default: '960px',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
  scrollHeight: {
    type: String,
    default: '20rem',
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

const emit = defineEmits(['focus', 'blur'])

// MegaMenuStyle's root callback reads instance.queryMatches / mobileActive /
// horizontal / vertical through the facade (the styleExposed object is filled
// AFTER the computeds below are defined); MegaMenuSub's own callbacks read
// the isItem* functions on its own facade.
const styleExposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { style: MegaMenuStyle, exposed: styleExposed })

// Provide $pcMegaMenu and $parentInstance (mirroring BaseMegaMenu's provide topology)
provide('$pcMegaMenu', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { $id } = base

// Mirrors the original's `data()` state. NB: `focusedItemInfo` is reassigned
// in THREE shapes (original quirks, preserved verbatim): `show()` adds a
// `level` key although the data shape uses `key`; `onEscapeKey` omits
// `parentKey`; the arrow handlers omit both. Everything but `index` is
// therefore optional.
const mobileActive = ref(false)
const focused = ref(false)
const focusedItemInfo = ref<{ index: number, level?: number, key?: string, parentKey?: string }>({ index: -1, key: '', parentKey: '' })
const activeItem = ref<MegaMenuProcessedItem | null>(null)
const dirty = ref(false)
const query = ref<MediaQueryList | null>(null)
const queryMatches = ref(false)
// String template ref (the original read `this.$refs.menubutton` in hide()
// and scrollInView()).
const menubutton = ref<HTMLElement | null>(null)

// Non-reactive instance fields from the original's custom options. NB:
// `target` was never assigned in the original (dead read in the outside-click
// listener — the guard behaves identically for null and undefined); the
// search fields mirror the original's declared component-level options.
let outsideClickListener: ((event: Event) => void) | null = null
let resizeListener: ((event: Event) => void) | null = null
let matchMediaListener: (() => void) | null = null
let container: HTMLElement | null = null
let menubar: HTMLElement | null | undefined = null
let searchValue: string | null = null
let searchTimeout: ReturnType<typeof setTimeout> | null = null
// Dead read. Assertion-init avoids TS narrowing the const to `never`
// (TS2339 on the `target.contains` read); reads stay verbatim.
const target = null as HTMLElement | null

const processedItems = computed(() => {
  return createProcessedItems(props.model || [])
})
const visibleItems = computed(() => {
  const processedItem = isNotEmpty(activeItem.value)
    ? activeItem.value
    : null

  return processedItem && processedItem.key === focusedItemInfo.value.parentKey
    ? (processedItem.items as MegaMenuProcessedItem[][]).reduce((items: MegaMenuProcessedItem[], col: MegaMenuProcessedItem[]) => {
        col.forEach((submenu) => {
          (submenu.items as MegaMenuProcessedItem[]).forEach((a) => {
            items.push(a)
          })
        })

        return items
      }, [])
    : processedItems.value
})
const horizontal = computed(() => {
  return props.orientation === 'horizontal'
})
const vertical = computed(() => {
  return props.orientation === 'vertical'
})
const focusedItemId = computed(() => {
  return isNotEmpty(focusedItemInfo.value.key)
    ? `${$id.value}_${focusedItemInfo.value.key}`
    : null
})

Object.assign(styleExposed, {
  queryMatches,
  mobileActive,
  horizontal,
  vertical,
})

watch(activeItem, (newItem) => {
  if (isNotEmpty(newItem)) {
    bindOutsideClickListener()
    bindResizeListener()
  }
  else {
    unbindOutsideClickListener()
    unbindResizeListener()
  }
})

onMounted(() => {
  bindMatchMediaListener()
})

onBeforeUnmount(() => {
  mobileActive.value = false
  unbindOutsideClickListener()
  unbindResizeListener()
  unbindMatchMediaListener()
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

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- isItemGroup (kept for API parity)
function isItemGroup(item: MenuItem) {
  return isNotEmpty(getItemProp(item, 'items'))
}

function isItemSeparator(item: MenuItem) {
  return getItemProp(item, 'separator')
}

function getProccessedItemLabel(processedItem: MegaMenuProcessedItem) {
  return processedItem
    ? getItemLabel(processedItem.item)
    : undefined
}

function isProccessedItemGroup(processedItem: MegaMenuProcessedItem) {
  return processedItem && isNotEmpty(processedItem.items)
}

function toggle(event: Event) {
  if (mobileActive.value) {
    mobileActive.value = false
    ZIndex.clear(menubar!)
    hide()
  }
  else {
    mobileActive.value = true
    // `$diatonicvue` channel: the facade bridges the test-env mocks
    // (globalProperties in prod, VTU global.mocks via the instance.proxy
    // fallback in tests) — same as the original's `this.$diatonicvue`.
    ZIndex.set('menu', menubar!, base.hostInstance.$diatonicvue.config.zIndex.menu)
    setTimeout(() => {
      show()
    }, 1)
  }

  bindOutsideClickListener()
  event.preventDefault()
}

function show() {
  // NB: the original assigns a `level` field here although the data shape
  // uses `key` — preserved verbatim.
  focusedItemInfo.value = {
    index: findFirstFocusedItemIndex(),
    level: 0,
    parentKey: '',
  }

  focus(menubar!)
}

function hide(event?: Event, isFocus?: boolean) {
  if (mobileActive.value) {
    mobileActive.value = false
    setTimeout(() => {
      focus(menubutton.value!, { preventScroll: true })
    }, 1)
  }

  activeItem.value = null
  focusedItemInfo.value = { index: -1, key: '', parentKey: '' }

  isFocus && focus(menubar!)
  dirty.value = false
}

function onFocus(event: Event) {
  focused.value = true

  if (focusedItemInfo.value.index === -1) {
    const index = findFirstFocusedItemIndex()
    const processedItem = findVisibleItem(index)

    focusedItemInfo.value = { index, key: processedItem!.key, parentKey: processedItem!.parentKey }
  }

  emit('focus', event)
}

function onBlur(event: Event) {
  focused.value = false
  focusedItemInfo.value = { index: -1, key: '', parentKey: '' }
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

function onItemChange(event: MegaMenuItemEvent) {
  const { processedItem, isFocus } = event

  if (isEmpty(processedItem)) {
    return
  }

  const { index, key, parentKey, items } = processedItem
  const grouped = isNotEmpty(items)

  grouped && (activeItem.value = processedItem)
  focusedItemInfo.value = { index, key, parentKey }

  grouped && (dirty.value = true)
  isFocus && focus(menubar!)
}

function onItemClick(event: MegaMenuItemEvent) {
  const { originalEvent, processedItem } = event
  const grouped = isProccessedItemGroup(processedItem)
  const root = isEmpty(processedItem.parent)
  const selected = isSelected(processedItem)

  if (selected) {
    const { index, key, parentKey } = processedItem

    activeItem.value = null
    focusedItemInfo.value = { index, key, parentKey }

    dirty.value = !root

    if (!mobileActive.value) {
      focus(menubar!, { preventScroll: true })
    }
  }
  else {
    if (grouped) {
      onItemChange(event)
    }
    else {
      hide(originalEvent)
    }
  }
}

function onItemMouseEnter(event: MegaMenuItemEvent) {
  if (!mobileActive.value && dirty.value) {
    onItemChange(event)
  }
}

function menuButtonClick(event: Event) {
  toggle(event)
}

function menuButtonKeydown(event: KeyboardEvent) {
  (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') && menuButtonClick(event)
}

function onArrowDownKey(event: KeyboardEvent) {
  if (horizontal.value) {
    if (isNotEmpty(activeItem.value) && activeItem.value!.key === focusedItemInfo.value.key) {
      focusedItemInfo.value = { index: -1, key: '', parentKey: activeItem.value!.key }
    }
    else {
      const processedItem = findVisibleItem(focusedItemInfo.value.index)
      const grouped = isProccessedItemGroup(processedItem!)

      if (grouped) {
        onItemChange({ originalEvent: event, processedItem: processedItem! })
        focusedItemInfo.value = { index: -1, key: processedItem!.key, parentKey: processedItem!.parentKey }
        searchValue = ''
      }
    }
  }

  const itemIndex = focusedItemInfo.value.index !== -1
    ? findNextItemIndex(focusedItemInfo.value.index)
    : findFirstFocusedItemIndex()

  changeFocusedItemInfo(event, itemIndex)
  event.preventDefault()
}

function onArrowUpKey(event: KeyboardEvent) {
  if (event.altKey && horizontal.value) {
    if (focusedItemInfo.value.index !== -1) {
      const processedItem = findVisibleItem(focusedItemInfo.value.index)
      const grouped = isProccessedItemGroup(processedItem!)

      if (!grouped && isNotEmpty(activeItem.value)) {
        if (focusedItemInfo.value.index === 0) {
          focusedItemInfo.value = { index: activeItem.value!.index, key: activeItem.value!.key, parentKey: activeItem.value!.parentKey }
          activeItem.value = null
        }
        else {
          changeFocusedItemInfo(event, findFirstItemIndex())
        }
      }
    }

    event.preventDefault()
  }
  else {
    const itemIndex = focusedItemInfo.value.index !== -1
      ? findPrevItemIndex(focusedItemInfo.value.index)
      : findLastFocusedItemIndex()

    changeFocusedItemInfo(event, itemIndex)
    event.preventDefault()
  }
}

function onArrowLeftKey(event: KeyboardEvent) {
  const processedItem = findVisibleItem(focusedItemInfo.value.index)
  const grouped = isProccessedItemGroup(processedItem!)

  if (grouped) {
    if (horizontal.value) {
      const itemIndex = focusedItemInfo.value.index !== -1
        ? findPrevItemIndex(focusedItemInfo.value.index)
        : findLastFocusedItemIndex()

      changeFocusedItemInfo(event, itemIndex)
    }
  }
  else {
    if (vertical.value && isNotEmpty(activeItem.value)) {
      if (processedItem!.columnIndex === 0) {
        focusedItemInfo.value = { index: activeItem.value!.index, key: activeItem.value!.key, parentKey: activeItem.value!.parentKey }
        activeItem.value = null
      }
    }

    const columnIndex = processedItem!.columnIndex - 1
    const itemIndex = visibleItems.value.findIndex(item => item.columnIndex === columnIndex)

    itemIndex !== -1 && changeFocusedItemInfo(event, itemIndex)
  }

  event.preventDefault()
}

function onArrowRightKey(event: KeyboardEvent) {
  const processedItem = findVisibleItem(focusedItemInfo.value.index)
  const grouped = isProccessedItemGroup(processedItem!)

  if (grouped) {
    if (vertical.value) {
      if (isNotEmpty(activeItem.value) && activeItem.value!.key === processedItem!.key) {
        focusedItemInfo.value = { index: -1, key: '', parentKey: activeItem.value!.key }
      }
      else {
        // NB: the original re-declares (shadows) `processedItem` here —
        // preserved verbatim.
        const processedItem = findVisibleItem(focusedItemInfo.value.index)
        const grouped = isProccessedItemGroup(processedItem!)

        if (grouped) {
          onItemChange({ originalEvent: event, processedItem: processedItem! })
          focusedItemInfo.value = { index: -1, key: processedItem!.key, parentKey: processedItem!.parentKey }
          searchValue = ''
        }
      }
    }

    const itemIndex = focusedItemInfo.value.index !== -1
      ? findNextItemIndex(focusedItemInfo.value.index)
      : findFirstFocusedItemIndex()

    changeFocusedItemInfo(event, itemIndex)
  }
  else {
    const columnIndex = processedItem!.columnIndex + 1
    const itemIndex = visibleItems.value.findIndex(item => item.columnIndex === columnIndex)

    itemIndex !== -1 && changeFocusedItemInfo(event, itemIndex)
  }

  event.preventDefault()
}

function onHomeKey(event: KeyboardEvent) {
  changeFocusedItemInfo(event, findFirstItemIndex())
  event.preventDefault()
}

function onEndKey(event: KeyboardEvent) {
  changeFocusedItemInfo(event, findLastItemIndex())
  event.preventDefault()
}

function onEnterKey(event: KeyboardEvent) {
  if (focusedItemInfo.value.index !== -1) {
    const element = findSingle(menubar!, `li[id="${`${focusedItemId.value}`}"]`) as HTMLElement
    const anchorElement = element && (findSingle(element, 'a[data-pc-section="itemlink"]') as HTMLElement)

    anchorElement
      ? anchorElement.click()
      : element && element.click()

    const processedItem = visibleItems.value[focusedItemInfo.value.index]
    const grouped = isProccessedItemGroup(processedItem)

    !grouped && changeFocusedItemInfo(event, findFirstFocusedItemIndex())
  }

  event.preventDefault()
}

function onSpaceKey(event: KeyboardEvent) {
  onEnterKey(event)
}

function onEscapeKey(event: KeyboardEvent) {
  if (isNotEmpty(activeItem.value)) {
    // NB: the original omits `parentKey` here — preserved verbatim.
    focusedItemInfo.value = { index: activeItem.value!.index, key: activeItem.value!.key }
    activeItem.value = null
  }

  event.preventDefault()
}

function onTabKey(event: KeyboardEvent) {
  if (focusedItemInfo.value.index !== -1) {
    const processedItem = findVisibleItem(focusedItemInfo.value.index)
    const grouped = isProccessedItemGroup(processedItem!)

    !grouped && onItemChange({ originalEvent: event, processedItem: processedItem! })
  }

  hide()
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: Event) => {
      // click targets are always nodes at runtime
      const clicked = event.target as Node | null
      const isOutsideContainer = container && !container.contains(clicked)
      const isOutsideTarget = !(target && (target === clicked || target.contains(clicked)))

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
    resizeListener = (event: Event) => {
      if (!isTouchDevice()) {
        hide(event, true)
      }

      mobileActive.value = false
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
    // NB: local renamed from the original's `query` — it would shadow the
    // same-named data ref (`this.query` there, `query.value` here).
    const mediaQuery = matchMedia(`(max-width: ${props.breakpoint})`)

    query.value = mediaQuery
    queryMatches.value = mediaQuery.matches

    matchMediaListener = () => {
      queryMatches.value = mediaQuery.matches
      mobileActive.value = false
    }

    query.value.addEventListener('change', matchMediaListener)
  }
}

function unbindMatchMediaListener() {
  if (matchMediaListener) {
    query.value!.removeEventListener('change', matchMediaListener)
    matchMediaListener = null
  }
}

function isItemMatched(processedItem: MegaMenuProcessedItem) {
  return isValidItem(processedItem) && getProccessedItemLabel(processedItem)?.toLocaleLowerCase().startsWith(searchValue!.toLocaleLowerCase())
}

function isValidItem(processedItem: MegaMenuProcessedItem) {
  return !!processedItem && !isItemDisabled(processedItem.item) && !isItemSeparator(processedItem.item) && isItemVisible(processedItem.item)
}

function isValidSelectedItem(processedItem: MegaMenuProcessedItem) {
  return isValidItem(processedItem) && isSelected(processedItem)
}

function isSelected(processedItem: MegaMenuProcessedItem) {
  return isNotEmpty(activeItem.value)
    ? activeItem.value!.key === processedItem.key
    : false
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

function findVisibleItem(index: number) {
  return isNotEmpty(visibleItems.value)
    ? visibleItems.value[index]
    : null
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
    changeFocusedItemInfo(event, itemIndex)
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

function changeFocusedItemInfo(event: KeyboardEvent, index: number) {
  const processedItem = findVisibleItem(index)

  focusedItemInfo.value.index = index
  focusedItemInfo.value.key = isNotEmpty(processedItem)
    ? processedItem!.key
    : ''
  scrollInView()
}

function scrollInView(index = -1) {
  const id = index !== -1
    ? `${$id.value}_${index}`
    : focusedItemId.value
  let element: Element | null

  if (id === null && queryMatches.value) {
    element = menubutton.value
  }
  else {
    element = findSingle(menubar!, `li[id="${id}"]`)
  }

  if (element) {
    element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
  }
}

function createProcessedItems(items: MenuItem[] | undefined, level = 0, parent: Record<string, never> | MegaMenuProcessedItem = {}, parentKey = '', columnIndex?: number) {
  const processedItems: MegaMenuProcessedItem[] = []

  items
  && items.forEach((item, index) => {
    const key = (parentKey !== ''
      ? `${parentKey}_`
      : '') + (columnIndex !== undefined
      ? `${columnIndex}_`
      : '') + index
    const newItem = {
      item,
      index,
      level,
      key,
      parent,
      parentKey,
      columnIndex: columnIndex !== undefined
        ? columnIndex
        : parent.columnIndex !== undefined
          ? parent.columnIndex
          : index,
    } as MegaMenuProcessedItem

    // NB: level-0 items with children are COLUMNS — the shared MenuItem
    // interface types `items` as MenuItem[], but at this level the runtime
    // value is an array of arrays; the assertion bridges the interface lie
    // (one per column, probe-verified).
    newItem.items
      = level === 0 && item.items && item.items.length > 0
        ? item.items.map((_items, _index) => createProcessedItems(_items as MenuItem[], level + 1, newItem, key, _index))
        : createProcessedItems(item.items, level + 1, newItem, key)
    processedItems.push(newItem)
  })

  return processedItems
}

function containerRef(el: Element | ComponentPublicInstance | null) {
  // :ref on a <div> — an element at runtime, never a component instance
  container = el as HTMLElement | null
}

function menubarRef(el: Element | ComponentPublicInstance | null) {
  // :ref on <MegaMenuSub> — a component instance at runtime; $el is its
  // root <ul> (the original's `this.$refs.menubar.$el`).
  menubar = el ? (el as ComponentPublicInstance).$el : undefined
}
</script>

<script lang="ts">
// MegaMenuProcessedItem — the processed-item shape built by
// createProcessedItems in <script setup> above. Exported from this plain
// <script> block (module scope — Toast/Editor precedent) so MegaMenuSub.vue
// can type-import it; deliberately NOT in MegaMenu.ts, because the .ts files
// are the public types surface (generate-dts emits a .d.ts per .ts and
// typedoc documents every export — apidoc parity gate). MenuItem is NOT
// re-imported here: both blocks share module scope (a duplicate import across
// them is TS2300), and import/first flags imports in this block — its
// --fix "reorder to top" rewrites corrupt the SFC (truncate <script setup>),
// so the import lives in <script setup> only (probe-verified).
// NB: `items` is POLYMORPHIC — level-0 items with children are COLUMNS
// (arrays of arrays); deeper levels are flat arrays.

export interface MegaMenuProcessedItem {
  item: MenuItem
  index: number
  level: number
  key: string
  parent: Record<string, never> | MegaMenuProcessedItem
  parentKey: string
  columnIndex: number
  items: MegaMenuProcessedItem[] | MegaMenuProcessedItem[][]
}
</script>

<template>
  <div :id="$id" :ref="containerRef" :class="base.cx('root')" v-bind="base.ptmi('root')">
    <div v-if="$slots.start" :class="base.cx('start')" v-bind="base.ptm('start')">
      <slot name="start" />
    </div>
    <!-- TODO: menubutton deprecated since v4.0. Use button -->
    <slot :id="$id" :name="$slots.button ? 'button' : 'menubutton'" :class="base.cx('button')" :toggleCallback="(event: Event) => menuButtonClick(event)">
      <a
        v-if="model && model.length > 0"
        ref="menubutton"
        role="button"
        tabindex="0"
        :class="base.cx('button')"
        :aria-haspopup="model.length && model.length > 0 ? true : false"
        :aria-expanded="mobileActive"
        :aria-controls="$id"
        :aria-label="$diatonicvue.config.locale.aria?.navigation"
        v-bind="base.ptm('button')"
        @click="menuButtonClick($event)"
        @keydown="menuButtonKeydown($event)"
      >
        <!-- TODO: menubuttonicon deprecated since v4.0. Use buttonicon -->
        <slot :name="$slots.buttonicon ? 'buttonicon' : 'menubuttonicon'">
          <BarsIcon v-bind="base.ptm('buttonIcon')" />
        </slot>
      </a>
    </slot>
    <MegaMenuSub
      :id="`${$id}_list`"
      :ref="menubarRef"
      :tabindex="!disabled ? tabindex : -1"
      role="menubar"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-disabled="disabled || undefined"
      :aria-orientation="orientation"
      :aria-activedescendant="focused ? focusedItemId : undefined"
      :menu-id="$id"
      :focused-item-id="focused ? (focusedItemId ?? undefined) : undefined"
      :items="processedItems"
      :horizontal="horizontal"
      :templates="$slots"
      :active-item="activeItem"
      :mobile-active="mobileActive"
      :level="0"
      :style="base.sx('rootList')"
      :pt="pt"
      :unstyled="unstyled"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeyDown"
      @item-click="onItemClick"
      @item-mouseenter="onItemMouseEnter"
    />
    <div v-if="$slots.end" :class="base.cx('end')" v-bind="base.ptm('end')">
      <slot name="end" />
    </div>
  </div>
</template>
