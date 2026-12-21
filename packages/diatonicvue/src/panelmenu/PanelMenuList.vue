<script setup lang="ts">
import type { MenuItem } from 'diatonicvue/menuitem'
import type { PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { findSingle, focus } from 'diatonicuix/utils/dom'
import { findLast, isEmpty, isNotEmpty, isPrintableCharacter, resolve } from 'diatonicuix/utils/object'
import { computed, ref, watch } from 'vue'
import PanelMenuSub from './PanelMenuSub.vue'

// Payloads emitted by PanelMenuSub (item-toggle / item-mousemove).
interface PanelMenuSubItemToggleEvent {
  processedItem: PanelMenuProcessedItem
  expanded: boolean
}

interface PanelMenuSubItemMouseMoveEvent {
  originalEvent: Event
  processedItem: PanelMenuProcessedItem
}

// Internal payload for changeFocusedItem (key-nav + search).
interface PanelMenuFocusChangeEvent {
  originalEvent: KeyboardEvent
  processedItem: PanelMenuProcessedItem | null | undefined
  focusOnNext?: boolean
  selfCheck?: boolean
  allowHeaderFocus?: boolean
}

defineOptions({
  name: 'PanelMenuList',
})

const props = defineProps({
  ...baseComponentProps,
  // The original's own props (verbatim — <script setup> has no props inheritance)
  panelId: {
    type: String,
    default: null,
  },
  items: {
    type: Array as PropType<MenuItem[]>,
    default: null,
  },
  templates: {
    type: Object,
    default: null,
  },
  expandedKeys: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['item-toggle', 'header-focus'])

// Non-reactive instance fields from the original's custom options
let searchTimeout: ReturnType<typeof setTimeout> | null = null
let searchValue: string | null = null

// hostName: the original declares `hostName: 'PanelMenu'` on itself — the
// composable's $getHostInstance walker resolves the PanelMenu host's $style
// (no own `style:` option, exactly like the original).
const base = useBaseComponent(props, { hostName: 'PanelMenu' })

// Mirrors the original's `data()` state.
const focused = ref(false)
const focusedItem = ref<PanelMenuProcessedItem | null | undefined>(null)
const activeItemPath = ref<PanelMenuProcessedItem[]>([])

// Dependency-first order (computed refs may not reference later computeds).
const processedItems = computed(() => {
  return createProcessedItems(props.items || [])
})
const visibleItems = computed(() => {
  return flatItems(processedItems.value)
})
const focusedItemId = computed(() => {
  return isNotEmpty(focusedItem.value)
    ? `${props.panelId}_${focusedItem.value!.key}`
    : null
})

watch(() => props.expandedKeys, (newValue) => {
  autoUpdateActiveItemPath(newValue)
})

// The original's `created()` hook — top-level code runs at the same point
// (setup, before mount) with every dependency already initialized.
autoUpdateActiveItemPath(props.expandedKeys)

function getItemProp(processedItem: PanelMenuProcessedItem, name: string) {
  return processedItem && processedItem.item
    ? resolve(processedItem.item[name])
    : undefined
}

function getItemLabel(processedItem: PanelMenuProcessedItem) {
  return getItemProp(processedItem, 'label')
}

function isItemVisible(processedItem: PanelMenuProcessedItem) {
  return getItemProp(processedItem, 'visible') !== false
}

function isItemDisabled(processedItem: PanelMenuProcessedItem) {
  return getItemProp(processedItem, 'disabled')
}

function isItemActive(processedItem: PanelMenuProcessedItem) {
  return activeItemPath.value.some(path => path.key === processedItem.parentKey)
}

function isItemGroup(processedItem: PanelMenuProcessedItem) {
  return isNotEmpty(processedItem.items)
}

function onFocus(event: FocusEvent) {
  focused.value = true
  focusedItem.value = focusedItem.value || (isElementInPanel(event, event.relatedTarget)
    ? findFirstItem()
    : findLastItem())
}

function onBlur() {
  focused.value = false
  focusedItem.value = null
  searchValue = ''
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
    case 'Tab':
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

function onArrowDownKey(event: KeyboardEvent) {
  const processedItem = isNotEmpty(focusedItem.value)
    ? findNextItem(focusedItem.value!)
    : findFirstItem()

  changeFocusedItem({ originalEvent: event, processedItem, focusOnNext: true })
  event.preventDefault()
}

function onArrowUpKey(event: KeyboardEvent) {
  const processedItem = isNotEmpty(focusedItem.value)
    ? findPrevItem(focusedItem.value!)
    : findLastItem()

  changeFocusedItem({ originalEvent: event, processedItem, selfCheck: true })
  event.preventDefault()
}

function onArrowLeftKey(event: KeyboardEvent) {
  if (isNotEmpty(focusedItem.value)) {
    const matched = activeItemPath.value.some(p => p.key === focusedItem.value!.key)

    if (matched) {
      activeItemPath.value = activeItemPath.value.filter(p => p.key !== focusedItem.value!.key)
    }
    else {
      focusedItem.value = isNotEmpty(focusedItem.value!.parent)
        // NB: `isNotEmpty({})` is false, so the ternary only ever picks a real
        // processed item here — the `Record<string, never>` empty-parent branch
        // is unreachable; the cast narrows the union accordingly.
        ? (focusedItem.value!.parent as PanelMenuProcessedItem)
        : focusedItem.value
    }

    event.preventDefault()
  }
}

function onArrowRightKey(event: KeyboardEvent) {
  if (isNotEmpty(focusedItem.value)) {
    const grouped = isItemGroup(focusedItem.value!)

    if (grouped) {
      const matched = activeItemPath.value.some(p => p.key === focusedItem.value!.key)

      if (matched) {
        onArrowDownKey(event)
      }
      else {
        activeItemPath.value = activeItemPath.value.filter(p => p.parentKey !== focusedItem.value!.parentKey)
        activeItemPath.value.push(focusedItem.value!)
      }
    }

    event.preventDefault()
  }
}

function onHomeKey(event: KeyboardEvent) {
  changeFocusedItem({
    originalEvent: event,
    processedItem: findFirstItem(),
    allowHeaderFocus: false,
  })
  event.preventDefault()
}

function onEndKey(event: KeyboardEvent) {
  changeFocusedItem({
    originalEvent: event,
    processedItem: findLastItem(),
    focusOnNext: true,
    allowHeaderFocus: false,
  })
  event.preventDefault()
}

function onEnterKey(event: KeyboardEvent) {
  if (isNotEmpty(focusedItem.value)) {
    const element = findSingle(base.hostInstance.$el, `li[id="${`${focusedItemId.value}`}"]`) as HTMLElement
    const anchorElement = element && ((findSingle(element, '[data-pc-section="itemlink"]') || findSingle(element, 'a,button')) as HTMLElement)

    anchorElement
      ? anchorElement.click()
      : element && element.click()
  }

  event.preventDefault()
}

function onSpaceKey(event: KeyboardEvent) {
  onEnterKey(event)
}

function onItemToggle(event: PanelMenuSubItemToggleEvent) {
  const { processedItem, expanded } = event

  if (props.expandedKeys) {
    emit('item-toggle', { item: processedItem.item, expanded })
  }
  else {
    activeItemPath.value = activeItemPath.value.filter(p => p.parentKey !== processedItem.parentKey)
    expanded && activeItemPath.value.push(processedItem)
  }

  focusedItem.value = processedItem
  focus(base.hostInstance.$el)
}

function onItemMouseMove(event: PanelMenuSubItemMouseMoveEvent) {
  if (focused.value) {
    focusedItem.value = event.processedItem
  }
}

function isElementInPanel(event: FocusEvent, element: EventTarget | null) {
  const panel = (event.currentTarget as Element).closest('[data-pc-section="panel"]')

  return panel && panel.contains(element as Node | null)
}

// TODO(phase-3): `searchLocale` is not declared anywhere on this component —
// the original read `this.searchLocale` (always undefined → default locale).
// `toLocaleLowerCase(undefined)` preserves that exactly.
function isItemMatched(processedItem: PanelMenuProcessedItem) {
  return isValidItem(processedItem) && getItemLabel(processedItem)?.toLocaleLowerCase(undefined).startsWith(searchValue!.toLocaleLowerCase(undefined))
}

function isVisibleItem(processedItem: PanelMenuProcessedItem) {
  return !!processedItem && (processedItem.level === 0 || isItemActive(processedItem)) && isItemVisible(processedItem)
}

function isValidItem(processedItem: PanelMenuProcessedItem) {
  return !!processedItem && !isItemDisabled(processedItem) && !getItemProp(processedItem, 'separator')
}

function findFirstItem() {
  return visibleItems.value.find(processedItem => isValidItem(processedItem))
}

function findLastItem() {
  return findLast(visibleItems.value, processedItem => isValidItem(processedItem))
}

function findNextItem(processedItem: PanelMenuProcessedItem) {
  const index = visibleItems.value.findIndex(item => item.key === processedItem.key)
  const matchedItem = index < visibleItems.value.length - 1
    ? visibleItems.value.slice(index + 1).find(pItem => isValidItem(pItem))
    : undefined

  return matchedItem || processedItem
}

function findPrevItem(processedItem: PanelMenuProcessedItem) {
  const index = visibleItems.value.findIndex(item => item.key === processedItem.key)
  const matchedItem = index > 0
    ? findLast(visibleItems.value.slice(0, index), pItem => isValidItem(pItem))
    : undefined

  return matchedItem || processedItem
}

function searchItems(event: KeyboardEvent, char: string) {
  searchValue = (searchValue || '') + char

  let matchedItem: PanelMenuProcessedItem | null | undefined = null
  let matched = false

  if (isNotEmpty(focusedItem.value)) {
    const focusedItemIndex = visibleItems.value.findIndex(processedItem => processedItem.key === focusedItem.value!.key)

    matchedItem = visibleItems.value.slice(focusedItemIndex).find(processedItem => isItemMatched(processedItem))
    matchedItem = isEmpty(matchedItem)
      ? visibleItems.value.slice(0, focusedItemIndex).find(processedItem => isItemMatched(processedItem))
      : matchedItem
  }
  else {
    matchedItem = visibleItems.value.find(processedItem => isItemMatched(processedItem))
  }

  if (isNotEmpty(matchedItem)) {
    matched = true
  }

  if (isEmpty(matchedItem) && isEmpty(focusedItem.value)) {
    matchedItem = findFirstItem()
  }

  if (isNotEmpty(matchedItem)) {
    changeFocusedItem({
      originalEvent: event,
      processedItem: matchedItem,
      allowHeaderFocus: false,
    })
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

function changeFocusedItem(event: PanelMenuFocusChangeEvent) {
  const { originalEvent, processedItem, focusOnNext, selfCheck, allowHeaderFocus = true } = event

  if (isNotEmpty(focusedItem.value) && focusedItem.value!.key !== processedItem!.key) {
    focusedItem.value = processedItem
    scrollInView()
  }
  else if (allowHeaderFocus) {
    emit('header-focus', { originalEvent, focusOnNext, selfCheck })
  }
}

function scrollInView() {
  const element = findSingle(base.hostInstance.$el, `li[id="${`${focusedItemId.value}`}"]`)

  if (element) {
    element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' })
  }
}

function autoUpdateActiveItemPath(expandedKeys: Record<string, unknown> | null) {
  activeItemPath.value = Object.entries(expandedKeys || {}).reduce((acc: PanelMenuProcessedItem[], [key, val]) => {
    if (val) {
      const processedItem = findProcessedItemByItemKey(key)

      processedItem && acc.push(processedItem)
    }

    return acc
  }, [])
}

// NB: the parameter is named `items` (not `processedItems` as in the original)
// so it does not shadow the `processedItems` computed this function falls back
// to at level 0.
// NB: `level === 0 && processedItems.value` evaluates to `false` (not undefined)
// when level > 0; the trailing `|| undefined` normalises that falsy so the
// `!items` guard below sees a uniform type — runtime behaviour unchanged.
function findProcessedItemByItemKey(key: string, items?: PanelMenuProcessedItem[], level = 0): PanelMenuProcessedItem | null | undefined {
  items = items || (level === 0 && processedItems.value) || undefined

  if (!items)
    return null

  for (let i = 0; i < items.length; i++) {
    const processedItem = items[i]

    if (getItemProp(processedItem, 'key') === key)
      return processedItem

    const matchedItem = findProcessedItemByItemKey(key, processedItem.items, level + 1)

    if (matchedItem)
      return matchedItem
  }
}

function createProcessedItems(items: MenuItem[] | undefined, level = 0, parent: Record<string, never> | PanelMenuProcessedItem = {}, parentKey = '') {
  const processedItems: PanelMenuProcessedItem[] = []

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
    } as PanelMenuProcessedItem

    newItem.items = createProcessedItems(item.items, level + 1, newItem, key)
    processedItems.push(newItem)
  })

  return processedItems
}

function flatItems(processedItems: PanelMenuProcessedItem[] | undefined, processedFlattenItems: PanelMenuProcessedItem[] = []) {
  processedItems
  && processedItems.forEach((processedItem) => {
    if (isVisibleItem(processedItem)) {
      processedFlattenItems.push(processedItem)
      flatItems(processedItem.items, processedFlattenItems)
    }
  })

  return processedFlattenItems
}
</script>

<script lang="ts">
// PanelMenuProcessedItem — the processed-item shape built by
// createProcessedItems in <script setup> above. Exported from this plain
// <script> block (module scope — Toast/Editor precedent) so PanelMenuSub.vue
// can type-import it; deliberately NOT in PanelMenu.ts, because the .ts files
// are the public types surface (generate-dts emits a .d.ts per .ts and
// typedoc documents every export — apidoc parity gate). MenuItem is NOT
// re-imported here: both blocks share module scope (a duplicate import across
// them is TS2300), and import/first flags imports in this block — its
// --fix "reorder to top" rewrites corrupt the SFC (truncate <script setup>),
// so the import lives in <script setup> only (probe-verified).

export interface PanelMenuProcessedItem {
  item: MenuItem
  index: number
  level: number
  key: string
  parent: Record<string, never> | PanelMenuProcessedItem
  parentKey: string
  items: PanelMenuProcessedItem[]
}
</script>

<template>
  <PanelMenuSub
    :id="`${panelId}_list`"
    :class="base.cx('rootList')"
    role="tree"
    :tabindex="-1"
    :aria-activedescendant="focused ? focusedItemId : undefined"
    :panel-id="panelId"
    :focused-item-id="focused ? focusedItemId : undefined"
    :items="processedItems"
    :templates="templates"
    :active-item-path="activeItemPath"
    :pt="pt"
    :unstyled="unstyled"
    v-bind="base.ptm('rootList')"
    @focus="onFocus"
    @blur="onBlur"
    @keydown="onKeyDown"
    @item-toggle="onItemToggle"
    @item-mousemove="onItemMouseMove"
  />
</template>
