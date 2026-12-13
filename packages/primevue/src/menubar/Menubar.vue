<script setup lang="ts">
import { findSingle, focus, isTouchDevice } from '@primeuix/utils/dom'
import { findLastIndex, isEmpty, isNotEmpty, isPrintableCharacter, resolve } from '@primeuix/utils/object'
import { ZIndex } from '@primeuix/utils/zindex'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import BarsIcon from '@primevue/icons/bars'
import MenubarStyle from 'primevue/menubar/style'
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import MenubarSub from './MenubarSub.vue'

defineOptions({
  name: 'Menubar',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseMenubar.vue props (verbatim — <script setup> has no props inheritance)
  model: {
    type: Array,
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
const styleExposed: Record<string, any> = {}

const base = useBaseComponent(props, { style: MenubarStyle, exposed: styleExposed })

// Provide $pcMenubar and $parentInstance (mirroring BaseMenubar's provide topology)
provide('$pcMenubar', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { $id } = base

// Mirrors the original's `data()` state.
const mobileActive = ref(false)
const focused = ref(false)
const focusedItemInfo = ref<any>({ index: -1, level: 0, parentKey: '' })
const activeItemPath = ref<any[]>([])
const dirty = ref(false)
const query = ref<any>(null)
const queryMatches = ref(false)
// String template ref (the original read `this.$refs.menubutton`).
const menubutton = ref<any>(null)

Object.assign(styleExposed, { queryMatches, mobileActive })

// Non-reactive instance fields from the original's custom options. NB:
// `target` was never declared NOR assigned in the original (dead read in the
// outside-click listener — `!(target && ...)` stays truthy for null just
// like undefined); `searchValue`/`searchTimeout`/`resizeListener` were
// undeclared too (runtime-undefined → every use site guards with `|| ''` /
// `if (...)`, so null is behaviorally identical).
let outsideClickListener: any = null
let resizeListener: any = null
let matchMediaListener: any = null
let container: any = null
let menubar: any = null
let searchValue: any = null
let searchTimeout: any = null
const target: any = null

const processedItems = computed(() => {
  return createProcessedItems(props.model || [])
})
const visibleItems = computed(() => {
  const processedItem = activeItemPath.value.find((p: any) => p.key === focusedItemInfo.value.parentKey)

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

function getItemProp(item: any, name: string) {
  return item
    ? resolve(item[name])
    : undefined
}

function getItemLabel(item: any) {
  return getItemProp(item, 'label')
}

function isItemDisabled(item: any) {
  return getItemProp(item, 'disabled')
}

function isItemVisible(item: any) {
  return getItemProp(item, 'visible') !== false
}

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- isItemGroup (kept for API parity)
function isItemGroup(item: any) {
  return isNotEmpty(getItemProp(item, 'items'))
}

function isItemSeparator(item: any) {
  return getItemProp(item, 'separator')
}

function getProccessedItemLabel(processedItem: any) {
  return processedItem
    ? getItemLabel(processedItem.item)
    : undefined
}

function isProccessedItemGroup(processedItem: any) {
  return processedItem && isNotEmpty(processedItem.items)
}

function toggle(event: any) {
  if (mobileActive.value) {
    mobileActive.value = false
    ZIndex.clear(menubar)
    hide()
  }
  else {
    mobileActive.value = true
    // `$primevue` channel: the facade bridges the test-env mocks (globalProperties
    // in prod, VTU global.mocks via the instance.proxy fallback in tests) —
    // same as the original's `this.$primevue`.
    ZIndex.set('menu', menubar, base.hostInstance.$primevue.config.zIndex.menu)
    setTimeout(() => {
      show()
    }, 1)
  }

  bindOutsideClickListener()
  event.preventDefault()
}

function show() {
  focus(menubar)
}

function hide(event?: any, isFocus?: boolean) {
  if (mobileActive.value) {
    mobileActive.value = false
    setTimeout(() => {
      focus(menubutton.value)
    }, 0)
  }

  activeItemPath.value = []
  focusedItemInfo.value = { index: -1, level: 0, parentKey: '' }

  isFocus && focus(menubar)
  dirty.value = false
}

function onFocus(event: any) {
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

function onBlur(event: any) {
  focused.value = false
  focusedItemInfo.value = { index: -1, level: 0, parentKey: '' }
  searchValue = ''
  dirty.value = false
  emit('blur', event)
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

function onItemChange(event: any, type?: string) {
  const { processedItem, isFocus } = event

  if (isEmpty(processedItem))
    return

  const { index, key, level, parentKey, items } = processedItem
  const grouped = isNotEmpty(items)
  // NB: local renamed from the original's `activeItemPath` (which shadowed
  // nothing there but would shadow the ref here).
  const newActiveItemPath = activeItemPath.value.filter((p: any) => p.parentKey !== parentKey && p.parentKey !== key)

  grouped && newActiveItemPath.push(processedItem)

  focusedItemInfo.value = { index, level, parentKey }

  grouped && (dirty.value = true)
  isFocus && focus(menubar)

  if (type === 'hover' && queryMatches.value) {
    return
  }

  activeItemPath.value = newActiveItemPath
}

function onItemClick(event: any) {
  const { originalEvent, processedItem } = event
  const grouped = isProccessedItemGroup(processedItem)
  const root = isEmpty(processedItem.parent)
  const selected = isSelected(processedItem)

  if (selected) {
    const { index, key, level, parentKey } = processedItem

    activeItemPath.value = activeItemPath.value.filter((p: any) => key !== p.key && key.startsWith(p.key))
    focusedItemInfo.value = { index, level, parentKey }

    dirty.value = !root
    focus(menubar)
  }
  else {
    if (grouped) {
      onItemChange(event)
    }
    else {
      const rootProcessedItem = root
        ? processedItem
        : activeItemPath.value.find((p: any) => p.parentKey === '')

      hide(originalEvent)
      changeFocusedItemIndex(originalEvent, rootProcessedItem
        ? rootProcessedItem.index
        : -1)

      mobileActive.value = false
      focus(menubar)
    }
  }
}

function onItemMouseEnter(event: any) {
  if (dirty.value) {
    onItemChange(event, 'hover')
  }
}

function onItemMouseMove(event: any) {
  if (focused.value) {
    changeFocusedItemIndex(event, event.processedItem.index)
  }
}

function menuButtonClick(event: any) {
  toggle(event)
}

function menuButtonKeydown(event: any) {
  (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') && menuButtonClick(event)
}

function onArrowDownKey(event: any) {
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

function onArrowUpKey(event: any) {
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
    const parentItem = activeItemPath.value.find((p: any) => p.key === processedItem.parentKey)

    if (focusedItemInfo.value.index === 0) {
      focusedItemInfo.value = {
        index: -1,
        parentKey: parentItem ? parentItem.parentKey : '',
      }
      searchValue = ''
      onArrowLeftKey(event)
      activeItemPath.value = activeItemPath.value.filter((p: any) => p.parentKey !== focusedItemInfo.value.parentKey)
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

function onArrowLeftKey(event: any) {
  const processedItem = visibleItems.value[focusedItemInfo.value.index]
  const parentItem = processedItem
    ? activeItemPath.value.find((p: any) => p.key === processedItem.parentKey)
    : null

  if (parentItem) {
    onItemChange({ originalEvent: event, processedItem: parentItem })
    activeItemPath.value = activeItemPath.value.filter((p: any) => p.parentKey !== focusedItemInfo.value.parentKey)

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

function onArrowRightKey(event: any) {
  const processedItem = visibleItems.value[focusedItemInfo.value.index]
  const parentItem = processedItem
    ? activeItemPath.value.find((p: any) => p.key === processedItem.parentKey)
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

function onHomeKey(event: any) {
  changeFocusedItemIndex(event, findFirstItemIndex())
  event.preventDefault()
}

function onEndKey(event: any) {
  changeFocusedItemIndex(event, findLastItemIndex())
  event.preventDefault()
}

function onEnterKey(event: any) {
  if (focusedItemInfo.value.index !== -1) {
    const element = findSingle(menubar, `li[id="${`${focusedItemId.value}`}"]`) as HTMLElement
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

function onSpaceKey(event: any) {
  onEnterKey(event)
}

function onEscapeKey(event: any) {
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

function onTabKey(event: any) {
  if (focusedItemInfo.value.index !== -1) {
    const processedItem = visibleItems.value[focusedItemInfo.value.index]
    const grouped = isProccessedItemGroup(processedItem)

    !grouped && onItemChange({ originalEvent: event, processedItem })
  }

  hide()
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: any) => {
      const isOutsideContainer = container && !container.contains(event.target)
      const isOutsideTarget = !(target && (target === event.target || target.contains(event.target)))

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
    resizeListener = (event: any) => {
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
    query.value.removeEventListener('change', matchMediaListener)
    matchMediaListener = null
  }
}

function isItemMatched(processedItem: any) {
  return isValidItem(processedItem) && getProccessedItemLabel(processedItem)?.toLocaleLowerCase().startsWith(searchValue.toLocaleLowerCase())
}

function isValidItem(processedItem: any) {
  return !!processedItem && !isItemDisabled(processedItem.item) && !isItemSeparator(processedItem.item) && isItemVisible(processedItem.item)
}

function isValidSelectedItem(processedItem: any) {
  return isValidItem(processedItem) && isSelected(processedItem)
}

function isSelected(processedItem: any) {
  return activeItemPath.value.some((p: any) => p.key === processedItem.key)
}

function findFirstItemIndex() {
  return visibleItems.value.findIndex((processedItem: any) => isValidItem(processedItem))
}

function findLastItemIndex() {
  return findLastIndex(visibleItems.value, (processedItem: any) => isValidItem(processedItem))
}

function findNextItemIndex(index: number) {
  const matchedItemIndex = index < visibleItems.value.length - 1
    ? visibleItems.value.slice(index + 1).findIndex((processedItem: any) => isValidItem(processedItem))
    : -1

  return matchedItemIndex > -1
    ? matchedItemIndex + index + 1
    : index
}

function findPrevItemIndex(index: number) {
  const matchedItemIndex = index > 0
    ? findLastIndex(visibleItems.value.slice(0, index), (processedItem: any) => isValidItem(processedItem))
    : -1

  return matchedItemIndex > -1
    ? matchedItemIndex
    : index
}

function findSelectedItemIndex() {
  return visibleItems.value.findIndex((processedItem: any) => isValidSelectedItem(processedItem))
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

function searchItems(event: any, char: string) {
  searchValue = (searchValue || '') + char

  let itemIndex = -1
  let matched = false

  if (focusedItemInfo.value.index !== -1) {
    itemIndex = visibleItems.value.slice(focusedItemInfo.value.index).findIndex((processedItem: any) => isItemMatched(processedItem))
    itemIndex = itemIndex === -1
      ? visibleItems.value.slice(0, focusedItemInfo.value.index).findIndex((processedItem: any) => isItemMatched(processedItem))
      : itemIndex + focusedItemInfo.value.index
  }
  else {
    itemIndex = visibleItems.value.findIndex((processedItem: any) => isItemMatched(processedItem))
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

function changeFocusedItemIndex(event: any, index: number) {
  if (focusedItemInfo.value.index !== index) {
    focusedItemInfo.value.index = index
    scrollInView()
  }
}

function scrollInView(index = -1) {
  const id = index !== -1
    ? `${$id.value}_${index}`
    : focusedItemId.value
  const element = findSingle(menubar, `li[id="${id}"]`)

  if (element) {
    element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' })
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

function containerRef(el: any) {
  container = el
}

function menubarRef(el: any) {
  menubar = el ? el.$el : undefined
}
</script>

<template>
  <div :ref="containerRef" :class="base.cx('root')" v-bind="base.ptmi('root')">
    <div v-if="$slots.start" :class="base.cx('start')" v-bind="base.ptm('start')">
      <slot name="start" />
    </div>
    <slot :id="$id" :name="$slots.button ? 'button' : 'menubutton'" :class="base.cx('button')" :toggle-callback="(event: any) => menuButtonClick(event)">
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
        :aria-label="$primevue.config.locale.aria?.navigation"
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
