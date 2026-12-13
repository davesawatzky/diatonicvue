<script setup lang="ts">
import { findSingle, focus } from '@primeuix/utils/dom'
import { findLast, isEmpty, isNotEmpty, isPrintableCharacter, resolve } from '@primeuix/utils/object'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import { computed, ref, watch } from 'vue'
import PanelMenuSub from './PanelMenuSub.vue'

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
    type: Array,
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
let searchTimeout: any = null
let searchValue: any = null

// hostName: the original declares `hostName: 'PanelMenu'` on itself — the
// composable's $getHostInstance walker resolves the PanelMenu host's $style
// (no own `style:` option, exactly like the original).
const base = useBaseComponent(props, { hostName: 'PanelMenu' })

// Mirrors the original's `data()` state.
const focused = ref(false)
const focusedItem = ref<any>(null)
const activeItemPath = ref<any[]>([])

// Dependency-first order (computed refs may not reference later computeds).
const processedItems = computed(() => {
  return createProcessedItems(props.items || [])
})
const visibleItems = computed(() => {
  return flatItems(processedItems.value)
})
const focusedItemId = computed(() => {
  return isNotEmpty(focusedItem.value)
    ? `${props.panelId}_${focusedItem.value.key}`
    : null
})

watch(() => props.expandedKeys, (newValue) => {
  autoUpdateActiveItemPath(newValue)
})

// The original's `created()` hook — top-level code runs at the same point
// (setup, before mount) with every dependency already initialized.
autoUpdateActiveItemPath(props.expandedKeys)

function getItemProp(processedItem: any, name: string) {
  return processedItem && processedItem.item
    ? resolve(processedItem.item[name])
    : undefined
}

function getItemLabel(processedItem: any) {
  return getItemProp(processedItem, 'label')
}

function isItemVisible(processedItem: any) {
  return getItemProp(processedItem, 'visible') !== false
}

function isItemDisabled(processedItem: any) {
  return getItemProp(processedItem, 'disabled')
}

function isItemActive(processedItem: any) {
  return activeItemPath.value.some(path => path.key === processedItem.parentKey)
}

function isItemGroup(processedItem: any) {
  return isNotEmpty(processedItem.items)
}

function onFocus(event: any) {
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

function onKeyDown(event: any) {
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

function onArrowDownKey(event: any) {
  const processedItem = isNotEmpty(focusedItem.value)
    ? findNextItem(focusedItem.value)
    : findFirstItem()

  changeFocusedItem({ originalEvent: event, processedItem, focusOnNext: true })
  event.preventDefault()
}

function onArrowUpKey(event: any) {
  const processedItem = isNotEmpty(focusedItem.value)
    ? findPrevItem(focusedItem.value)
    : findLastItem()

  changeFocusedItem({ originalEvent: event, processedItem, selfCheck: true })
  event.preventDefault()
}

function onArrowLeftKey(event: any) {
  if (isNotEmpty(focusedItem.value)) {
    const matched = activeItemPath.value.some(p => p.key === focusedItem.value.key)

    if (matched) {
      activeItemPath.value = activeItemPath.value.filter(p => p.key !== focusedItem.value.key)
    }
    else {
      focusedItem.value = isNotEmpty(focusedItem.value.parent)
        ? focusedItem.value.parent
        : focusedItem.value
    }

    event.preventDefault()
  }
}

function onArrowRightKey(event: any) {
  if (isNotEmpty(focusedItem.value)) {
    const grouped = isItemGroup(focusedItem.value)

    if (grouped) {
      const matched = activeItemPath.value.some(p => p.key === focusedItem.value.key)

      if (matched) {
        onArrowDownKey(event)
      }
      else {
        activeItemPath.value = activeItemPath.value.filter(p => p.parentKey !== focusedItem.value.parentKey)
        activeItemPath.value.push(focusedItem.value)
      }
    }

    event.preventDefault()
  }
}

function onHomeKey(event: any) {
  changeFocusedItem({
    originalEvent: event,
    processedItem: findFirstItem(),
    allowHeaderFocus: false,
  })
  event.preventDefault()
}

function onEndKey(event: any) {
  changeFocusedItem({
    originalEvent: event,
    processedItem: findLastItem(),
    focusOnNext: true,
    allowHeaderFocus: false,
  })
  event.preventDefault()
}

function onEnterKey(event: any) {
  if (isNotEmpty(focusedItem.value)) {
    const element = findSingle(base.hostInstance.$el, `li[id="${`${focusedItemId.value}`}"]`) as HTMLElement
    const anchorElement = element && ((findSingle(element, '[data-pc-section="itemlink"]') || findSingle(element, 'a,button')) as HTMLElement)

    anchorElement
      ? anchorElement.click()
      : element && element.click()
  }

  event.preventDefault()
}

function onSpaceKey(event: any) {
  onEnterKey(event)
}

function onItemToggle(event: any) {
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

function onItemMouseMove(event: any) {
  if (focused.value) {
    focusedItem.value = event.processedItem
  }
}

function isElementInPanel(event: any, element: any) {
  const panel = event.currentTarget.closest('[data-pc-section="panel"]')

  return panel && panel.contains(element)
}

// TODO(phase-3): `searchLocale` is not declared anywhere on this component —
// the original read `this.searchLocale` (always undefined → default locale).
// `toLocaleLowerCase(undefined)` preserves that exactly.
function isItemMatched(processedItem: any) {
  return isValidItem(processedItem) && getItemLabel(processedItem)?.toLocaleLowerCase(undefined).startsWith(searchValue.toLocaleLowerCase(undefined))
}

function isVisibleItem(processedItem: any) {
  return !!processedItem && (processedItem.level === 0 || isItemActive(processedItem)) && isItemVisible(processedItem)
}

function isValidItem(processedItem: any) {
  return !!processedItem && !isItemDisabled(processedItem) && !getItemProp(processedItem, 'separator')
}

function findFirstItem() {
  return visibleItems.value.find(processedItem => isValidItem(processedItem))
}

function findLastItem() {
  return findLast(visibleItems.value, processedItem => isValidItem(processedItem))
}

function findNextItem(processedItem: any) {
  const index = visibleItems.value.findIndex(item => item.key === processedItem.key)
  const matchedItem = index < visibleItems.value.length - 1
    ? visibleItems.value.slice(index + 1).find(pItem => isValidItem(pItem))
    : undefined

  return matchedItem || processedItem
}

function findPrevItem(processedItem: any) {
  const index = visibleItems.value.findIndex(item => item.key === processedItem.key)
  const matchedItem = index > 0
    ? findLast(visibleItems.value.slice(0, index), pItem => isValidItem(pItem))
    : undefined

  return matchedItem || processedItem
}

function searchItems(event: any, char: string) {
  searchValue = (searchValue || '') + char

  let matchedItem: any = null
  let matched = false

  if (isNotEmpty(focusedItem.value)) {
    const focusedItemIndex = visibleItems.value.findIndex(processedItem => processedItem.key === focusedItem.value.key)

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

function changeFocusedItem(event: any) {
  const { originalEvent, processedItem, focusOnNext, selfCheck, allowHeaderFocus = true } = event

  if (isNotEmpty(focusedItem.value) && focusedItem.value.key !== processedItem.key) {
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

function autoUpdateActiveItemPath(expandedKeys: any) {
  activeItemPath.value = Object.entries(expandedKeys || {}).reduce((acc: any[], [key, val]) => {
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
function findProcessedItemByItemKey(key: string, items?: any, level = 0): any {
  items = items || (level === 0 && processedItems.value)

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

function createProcessedItems(items: any, level = 0, parent: any = {}, parentKey = '') {
  const processedItems: any[] = []

  items
  && items.forEach((item: any, index: number) => {
    const key = (parentKey !== ''
      ? `${parentKey}_`
      : '') + index
    const newItem: any = {
      item,
      index,
      level,
      key,
      parent,
      parentKey,
    }

    newItem.items = createProcessedItems(item.items, level + 1, newItem, key)
    processedItems.push(newItem)
  })

  return processedItems
}

function flatItems(processedItems: any, processedFlattenItems: any[] = []) {
  processedItems
  && processedItems.forEach((processedItem: any) => {
    if (isVisibleItem(processedItem)) {
      processedFlattenItems.push(processedItem)
      flatItems(processedItem.items, processedFlattenItems)
    }
  })

  return processedFlattenItems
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
