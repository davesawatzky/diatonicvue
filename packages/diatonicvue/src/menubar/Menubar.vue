<script setup lang="ts">
import type { MenuItem } from 'diatonicvue/menuitem'
import type { ComponentPublicInstance, PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import BarsIcon from '@diatonicvue/icons/bars'
import { findSingle, focus, isTouchDevice } from 'diatonicuix/utils/dom'
import { findLastIndex, isEmpty, isNotEmpty, isPrintableCharacter, resolve } from 'diatonicuix/utils/object'
import { ZIndex } from 'diatonicuix/utils/zindex'
import MenubarStyle from 'diatonicvue/menubar/style'
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import MenubarSub from './MenubarSub.vue'

// Payload emitted by MenubarSub (item-click/item-mouseenter/item-mousemove).
interface MenubarItemEvent {
  originalEvent: Event
  processedItem: MenubarProcessedItem
  isFocus?: boolean
}

defineOptions({
  name: 'Menubar',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseMenubar.vue props (verbatim — <script setup> has no props inheritance)
  model: {
    type: Array as PropType<MenuItem[]>,
    default: null,
  },
  buttonProps: {
    type: null,
    default: null,
  },
  breakpoint: {
    type: String,
    default: '960px',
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

// MenubarStyle's root callback reads instance.queryMatches /
// instance.mobileActive through the facade; the exposed object is filled
// after the composable call.
const styleExposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { style: MenubarStyle, exposed: styleExposed })

// Provide $pcMenubar and $parentInstance (mirroring BaseMenubar's provide topology)
provide('$pcMenubar', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { $id } = base

// Mirrors the original's `data()` state. NB: `focusedItemInfo`'s `level` is
// optional — the arrow-key handlers reassign it WITHOUT the `level` key
// (original quirk; the `level !== 0` check in onEscapeKey then reads
// undefined).
const mobileActive = ref(false)
const focused = ref(false)
const focusedItemInfo = ref<{ index: number, level?: number, parentKey: string }>({ index: -1, level: 0, parentKey: '' })
const activeItemPath = ref<MenubarProcessedItem[]>([])
const dirty = ref(false)
const query = ref<MediaQueryList | null>(null)
const queryMatches = ref(false)
// String template ref (the original read `this.$refs.menubutton`).
const menubutton = ref<HTMLElement | null>(null)

Object.assign(styleExposed, { queryMatches, mobileActive })

// Non-reactive instance fields from the original's custom options. NB:
// `target` was never declared NOR assigned in the original (dead read in the
// outside-click listener — `!(target && ...)` stays truthy for null just
// like undefined); `searchValue`/`searchTimeout`/`resizeListener` were
// undeclared too (runtime-undefined → every use site guards with `|| ''` /
// `if (...)`, so null is behaviorally identical).
let outsideClickListener: ((event: Event) => void) | null = null
let resizeListener: ((event: Event) => void) | null = null
let matchMediaListener: (() => void) | null = null
let container: HTMLElement | null = null
let menubar: HTMLElement | null | undefined = null
let searchValue: string | null = null
let searchTimeout: ReturnType<typeof setTimeout> | null = null
// Dead read (never assigned in the original either). Assertion-init avoids
// TS narrowing the const to `never` (TS2339 on the `target.contains` read);
// reads stay verbatim.
const target = null as HTMLElement | null

const processedItems = computed(() => {
  return createProcessedItems(props.model || [])
})
const visibleItems = computed(() => {
  const processedItem = activeItemPath.value.find(p => p.key === focusedItemInfo.value.parentKey)

  return processedItem ? processedItem.items : processedItems.value
})
const focusedItemId = computed(() => {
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

  if (container) {
    ZIndex.clear(container)
  }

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

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- isItemGroup (kept for API parity)
function isItemGroup(item: MenuItem) {
  return isNotEmpty(getItemProp(item, 'items'))
}

function isItemSeparator(item: MenuItem) {
  return getItemProp(item, 'separator')
}

function getProccessedItemLabel(processedItem: MenubarProcessedItem) {
  return processedItem
    ? getItemLabel(processedItem.item)
    : undefined
}

function isProccessedItemGroup(processedItem: MenubarProcessedItem) {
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
    // `$diatonicvue` channel: the facade bridges the test-env mocks (globalProperties
    // in prod, VTU global.mocks via the instance.proxy fallback in tests) —
    // same as the original's `this.$diatonicvue`.
    ZIndex.set('menu', menubar!, base.hostInstance.$diatonicvue.config.zIndex.menu)
    setTimeout(() => {
      show()
    }, 1)
  }

  bindOutsideClickListener()
  event.preventDefault()
}

function show() {
  focus(menubar!)
}

function hide(event?: Event, isFocus?: boolean) {
  if (mobileActive.value) {
    mobileActive.value = false
    setTimeout(() => {
      focus(menubutton.value!)
    }, 0)
  }

  activeItemPath.value = []
  focusedItemInfo.value = { index: -1, level: 0, parentKey: '' }

  isFocus && focus(menubar!)
  dirty.value = false
}

function onFocus(event: Event) {
  focused.value = true
  focusedItemInfo.value = focusedItemInfo.value.index !== -1
    ? focusedItemInfo.value
    : {
        index: findFirstFocusedItemIndex(),
        level: 0,
        parentKey: '',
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

function onItemChange(event: MenubarItemEvent, type?: string) {
  const { processedItem, isFocus } = event

  if (isEmpty(processedItem))
    return

  const { index, key, level, parentKey, items } = processedItem
  const grouped = isNotEmpty(items)
  // NB: local renamed from the original's `activeItemPath` (which shadowed
  // nothing there but would shadow the ref here).
  const newActiveItemPath = activeItemPath.value.filter(p => p.parentKey !== parentKey && p.parentKey !== key)

  grouped && newActiveItemPath.push(processedItem)

  focusedItemInfo.value = { index, level, parentKey }

  grouped && (dirty.value = true)
  isFocus && focus(menubar!)

  if (type === 'hover' && queryMatches.value) {
    return
  }

  activeItemPath.value = newActiveItemPath
}

function onItemClick(event: MenubarItemEvent) {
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

      mobileActive.value = false
      focus(menubar!)
    }
  }
}

function onItemMouseEnter(event: MenubarItemEvent) {
  if (dirty.value) {
    onItemChange(event, 'hover')
  }
}

function onItemMouseMove(event: MenubarItemEvent) {
  if (focused.value) {
    changeFocusedItemIndex(event, event.processedItem.index)
  }
}

function menuButtonClick(event: Event) {
  toggle(event)
}

function menuButtonKeydown(event: KeyboardEvent) {
  (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') && menuButtonClick(event)
}

function onArrowDownKey(event: KeyboardEvent) {
  const processedItem = visibleItems.value[focusedItemInfo.value.index]
  const root = processedItem
    ? isEmpty(processedItem.parent)
    : null

  if (root) {
    const grouped = isProccessedItemGroup(processedItem)

    if (grouped) {
      onItemChange({ originalEvent: event, processedItem })
      focusedItemInfo.value = { index: -1, parentKey: processedItem.key }
      onArrowRightKey(event)
    }
  }
  else {
    const itemIndex = focusedItemInfo.value.index !== -1
      ? findNextItemIndex(focusedItemInfo.value.index)
      : findFirstFocusedItemIndex()

    changeFocusedItemIndex(event, itemIndex)
  }

  event.preventDefault()
}

function onArrowUpKey(event: KeyboardEvent) {
  const processedItem = visibleItems.value[focusedItemInfo.value.index]
  const root = isEmpty(processedItem.parent)

  if (root) {
    const grouped = isProccessedItemGroup(processedItem)

    if (grouped) {
      onItemChange({ originalEvent: event, processedItem })
      focusedItemInfo.value = { index: -1, parentKey: processedItem.key }
      const itemIndex = findLastItemIndex()

      changeFocusedItemIndex(event, itemIndex)
    }
  }
  else {
    const parentItem = activeItemPath.value.find(p => p.key === processedItem.parentKey)

    if (focusedItemInfo.value.index === 0) {
      focusedItemInfo.value = {
        index: -1,
        parentKey: parentItem ? parentItem.parentKey : '',
      }
      searchValue = ''
      onArrowLeftKey(event)
      activeItemPath.value = activeItemPath.value.filter(p => p.parentKey !== focusedItemInfo.value.parentKey)
    }
    else {
      const itemIndex = focusedItemInfo.value.index !== -1
        ? findPrevItemIndex(focusedItemInfo.value.index)
        : findLastFocusedItemIndex()

      changeFocusedItemIndex(event, itemIndex)
    }
  }

  event.preventDefault()
}

function onArrowLeftKey(event: KeyboardEvent) {
  const processedItem = visibleItems.value[focusedItemInfo.value.index]
  const parentItem = processedItem
    ? activeItemPath.value.find(p => p.key === processedItem.parentKey)
    : null

  if (parentItem) {
    onItemChange({ originalEvent: event, processedItem: parentItem })
    activeItemPath.value = activeItemPath.value.filter(p => p.parentKey !== focusedItemInfo.value.parentKey)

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

function onArrowRightKey(event: KeyboardEvent) {
  const processedItem = visibleItems.value[focusedItemInfo.value.index]
  const parentItem = processedItem
    ? activeItemPath.value.find(p => p.key === processedItem.parentKey)
    : null

  if (parentItem) {
    const grouped = isProccessedItemGroup(processedItem)

    if (grouped) {
      onItemChange({ originalEvent: event, processedItem })
      focusedItemInfo.value = { index: -1, parentKey: processedItem.key }
      onArrowDownKey(event)
    }
  }
  else {
    const itemIndex = focusedItemInfo.value.index !== -1
      ? findNextItemIndex(focusedItemInfo.value.index)
      : findFirstFocusedItemIndex()

    changeFocusedItemIndex(event, itemIndex)
    event.preventDefault()
  }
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
    const anchorElement = element && (findSingle(element, 'a[data-pc-section="itemlink"]') as HTMLElement)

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
  if (focusedItemInfo.value.level !== 0) {
    const _focusedItemInfo = focusedItemInfo.value

    hide(event, false)
    focusedItemInfo.value = {
      index: Number(_focusedItemInfo.parentKey.split('_')[0]),
      level: 0,
      parentKey: '',
    }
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
    // same-named data ref (`this.query = query` there, `query.value = ...`
    // here needs the ref to stay visible).
    const mediaQuery = matchMedia(`(max-width: ${props.breakpoint})`)

    query.value = mediaQuery
    queryMatches.value = mediaQuery.matches

    matchMediaListener = () => {
      queryMatches.value = mediaQuery.matches
      mobileActive.value = false
    }

    mediaQuery.addEventListener('change', matchMediaListener)
  }
}

function unbindMatchMediaListener() {
  if (matchMediaListener) {
    query.value!.removeEventListener('change', matchMediaListener)
    matchMediaListener = null
  }
}

function isItemMatched(processedItem: MenubarProcessedItem) {
  return isValidItem(processedItem) && getProccessedItemLabel(processedItem)?.toLocaleLowerCase().startsWith(searchValue!.toLocaleLowerCase())
}

function isValidItem(processedItem: MenubarProcessedItem) {
  return !!processedItem && !isItemDisabled(processedItem.item) && !isItemSeparator(processedItem.item) && isItemVisible(processedItem.item)
}

function isValidSelectedItem(processedItem: MenubarProcessedItem) {
  return isValidItem(processedItem) && isSelected(processedItem)
}

function isSelected(processedItem: MenubarProcessedItem) {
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

function changeFocusedItemIndex(event: Event | MenubarItemEvent, index: number) {
  if (focusedItemInfo.value.index !== index) {
    focusedItemInfo.value.index = index
    scrollInView()
  }
}

function scrollInView(index = -1) {
  const id = index !== -1
    ? `${$id.value}_${index}`
    : focusedItemId.value
  const element = findSingle(menubar!, `li[id="${id}"]`)

  if (element) {
    element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' })
  }
}

function createProcessedItems(items: MenuItem[] | undefined, level = 0, parent: Record<string, never> | MenubarProcessedItem = {}, parentKey = '') {
  const processedItems: MenubarProcessedItem[] = []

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
    } as MenubarProcessedItem

    newItem.items = createProcessedItems(item.items, level + 1, newItem, key)
    processedItems.push(newItem)
  })

  return processedItems
}

function containerRef(el: Element | ComponentPublicInstance | null) {
  // :ref on a <div> — an element at runtime, never a component instance
  container = el as HTMLElement | null
}

function menubarRef(el: Element | ComponentPublicInstance | null) {
  // :ref on <MenubarSub> — a component instance at runtime; $el is its
  // root <ul> (the original's `this.$refs.menubar.$el`).
  menubar = el ? (el as ComponentPublicInstance).$el : undefined
}
</script>

<script lang="ts">
// MenubarProcessedItem — the processed-item shape built by
// createProcessedItems in <script setup> above. Exported from this plain
// <script> block (module scope — Toast/Editor precedent) so MenubarSub.vue
// can type-import it; deliberately NOT in Menubar.ts, because the .ts files
// are the public types surface (generate-dts emits a .d.ts per .ts and
// typedoc documents every export — apidoc parity gate). MenuItem is NOT
// re-imported here: both blocks share module scope (a duplicate import across
// them is TS2300), and import/first flags imports in this block — its
// --fix "reorder to top" rewrites corrupt the SFC (truncate <script setup>),
// so the import lives in <script setup> only (probe-verified).

export interface MenubarProcessedItem {
  item: MenuItem
  index: number
  level: number
  key: string
  parent: Record<string, never> | MenubarProcessedItem
  parentKey: string
  items: MenubarProcessedItem[]
}
</script>

<template>
  <div :ref="containerRef" :class="base.cx('root')" v-bind="base.ptmi('root')">
    <div v-if="$slots.start" :class="base.cx('start')" v-bind="base.ptm('start')">
      <slot name="start" />
    </div>
    <slot :id="$id" :name="$slots.button ? 'button' : 'menubutton'" :class="base.cx('button')" :toggleCallback="(event: Event) => menuButtonClick(event)">
      <!-- TODO: menubutton deprecated since v4.0 -->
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
        v-bind="{ ...buttonProps, ...base.ptm('button') }"
        @click="menuButtonClick($event)"
        @keydown="menuButtonKeydown($event)"
      >
        <!-- TODO: menubuttonicon deprecated since v4.0 -->
        <slot :name="$slots.buttonicon ? 'buttonicon' : 'menubuttonicon'">
          <BarsIcon v-bind="base.ptm('buttonicon')" />
        </slot>
      </a>
    </slot>
    <MenubarSub
      :id="`${$id}_list`"
      :ref="menubarRef"
      role="menubar"
      :items="processedItems"
      :templates="$slots"
      :root="true"
      :mobile-active="mobileActive"
      tabindex="0"
      :aria-activedescendant="focused ? focusedItemId : undefined"
      :menu-id="$id"
      :focused-item-id="focused ? (focusedItemId ?? undefined) : undefined"
      :active-item-path="activeItemPath"
      :level="0"
      :aria-labelledby="ariaLabelledby"
      :aria-label="ariaLabel"
      :pt="pt"
      :unstyled="unstyled"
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
</template>
