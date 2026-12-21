<script setup lang="ts">
import type { MenuItem } from 'diatonicvue/menuitem'
import type { PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import ChevronRightIcon from '@diatonicvue/icons/chevronright'
import { findSingle, focus, getAttribute } from 'diatonicuix/utils/dom'
import { equals, isNotEmpty, resolve } from 'diatonicuix/utils/object'
import PanelMenuStyle from 'diatonicvue/panelmenu/style'
import { mergeProps, provide, ref } from 'vue'
import PanelMenuList from './PanelMenuList.vue'

// Payloads emitted by PanelMenuList (item-toggle / header-focus).
interface PanelMenuItemToggleEvent {
  item: MenuItem
  expanded?: boolean
}

interface PanelMenuHeaderFocusEvent {
  originalEvent: KeyboardEvent
  focusOnNext?: boolean
  selfCheck?: boolean
}

defineOptions({
  name: 'PanelMenu',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BasePanelMenu.vue props (verbatim — <script setup> has no props inheritance)
  model: {
    type: Array as PropType<MenuItem[]>,
    default: null,
  },
  expandedKeys: {
    type: Object,
    default: null,
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
})

const emit = defineEmits(['update:expandedKeys', 'panel-open', 'panel-close'])

// PanelMenuStyle's header callback reads instance.isItemActive /
// instance.isItemDisabled through the facade; the exposed object is filled
// after the composable call (the functions below are hoisted declarations).
const styleExposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { style: PanelMenuStyle, exposed: styleExposed })

// Provide $pcPanelMenu and $parentInstance (mirroring BasePanelMenu's provide topology)
provide('$pcPanelMenu', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { $id } = base

// Mirrors the original's `data()` state.
const activeItem = ref<MenuItem | null>(null)
const activeItems = ref<MenuItem[]>([])

Object.assign(styleExposed, {
  isItemActive,
  isItemDisabled,
})

function getItemProp(item: MenuItem, name: string) {
  return item
    ? resolve(item[name])
    : undefined
}

function getItemLabel(item: MenuItem) {
  return getItemProp(item, 'label')
}

function getPTOptions(key: string, item: MenuItem, index: number) {
  return base.ptm(key, {
    context: {
      index,
      active: isItemActive(item),
      focused: isItemFocused(item),
      disabled: isItemDisabled(item),
    },
  })
}

function isItemActive(item: MenuItem) {
  return props.expandedKeys
    ? props.expandedKeys[getItemProp(item, 'key')]
    : props.multiple
      ? activeItems.value.some(subItem => equals(item, subItem))
      : equals(item, activeItem.value)
}

function isItemVisible(item: MenuItem) {
  return getItemProp(item, 'visible') !== false
}

function isItemDisabled(item: MenuItem) {
  return getItemProp(item, 'disabled')
}

function isItemFocused(item: MenuItem) {
  return equals(item, activeItem.value)
}

function isItemGroup(item: MenuItem) {
  return isNotEmpty(item.items)
}

function getPanelId(index: number) {
  return `${$id.value}_${index}`
}

function getPanelKey(index: number) {
  return getPanelId(index)
}

function getHeaderId(index: number) {
  return `${getPanelId(index)}_header`
}

function getContentId(index: number) {
  return `${getPanelId(index)}_content`
}

function onHeaderClick(event: MouseEvent | KeyboardEvent, item: MenuItem) {
  if (isItemDisabled(item)) {
    event.preventDefault()

    return
  }

  if (item.command) {
    item.command({ originalEvent: event, item })
  }

  changeActiveItem(event, item)
  focus(event.currentTarget as HTMLElement)
}

function onHeaderKeyDown(event: KeyboardEvent, item: MenuItem) {
  switch (event.code) {
    case 'ArrowDown':
      onHeaderArrowDownKey(event)
      break

    case 'ArrowUp':
      onHeaderArrowUpKey(event)
      break

    case 'Home':
      onHeaderHomeKey(event)
      break

    case 'End':
      onHeaderEndKey(event)
      break

    case 'Enter':
    case 'NumpadEnter':
    case 'Space':
      onHeaderEnterKey(event, item)
      break

    default:
      break
  }
}

function onHeaderArrowDownKey(event: KeyboardEvent) {
  const rootList = getAttribute(event.currentTarget as Element, 'data-p-active') === true
    ? findSingle((event.currentTarget as Element).nextElementSibling!, '[data-pc-section="rootlist"]')
    : null

  rootList
    ? focus(rootList as HTMLElement)
    : updateFocusedHeader({ originalEvent: event, focusOnNext: true })
  event.preventDefault()
}

function onHeaderArrowUpKey(event: KeyboardEvent) {
  const prevHeader = findPrevHeader((event.currentTarget as Element).parentElement) || findLastHeader()
  const rootList = getAttribute(prevHeader!, 'data-p-active') === true
    ? findSingle(prevHeader!.nextElementSibling!, '[data-pc-section="rootlist"]')
    : null

  rootList
    ? focus(rootList as HTMLElement)
    : updateFocusedHeader({ originalEvent: event, focusOnNext: false })
  event.preventDefault()
}

function onHeaderHomeKey(event: KeyboardEvent) {
  changeFocusedHeader(event, findFirstHeader())
  event.preventDefault()
}

function onHeaderEndKey(event: KeyboardEvent) {
  changeFocusedHeader(event, findLastHeader())
  event.preventDefault()
}

function onHeaderEnterKey(event: KeyboardEvent, item: MenuItem) {
  const headerAction = findSingle(event.currentTarget as Element, '[data-pc-section="headerlink"]') as HTMLElement

  headerAction
    ? headerAction.click()
    : onHeaderClick(event, item)
  event.preventDefault()
}

function findNextHeader(panelElement: Element | null, selfCheck = false): HTMLElement | null {
  const nextPanelElement = selfCheck ? panelElement : panelElement!.nextElementSibling
  const headerElement = findSingle(nextPanelElement!, '[data-pc-section="header"]') as HTMLElement | null

  return headerElement
    ? (getAttribute(headerElement, 'data-p-disabled')
        ? findNextHeader(headerElement.parentElement)
        : headerElement)
    : null
}

function findPrevHeader(panelElement: Element | null, selfCheck = false): HTMLElement | null {
  const prevPanelElement = selfCheck ? panelElement : panelElement!.previousElementSibling
  const headerElement = findSingle(prevPanelElement!, '[data-pc-section="header"]') as HTMLElement | null

  return headerElement
    ? (getAttribute(headerElement, 'data-p-disabled')
        ? findPrevHeader(headerElement.parentElement)
        : headerElement)
    : null
}

function findFirstHeader() {
  return findNextHeader(base.hostInstance.$el.firstElementChild, true)
}

function findLastHeader() {
  return findPrevHeader(base.hostInstance.$el.lastElementChild, true)
}

function updateFocusedHeader(event: PanelMenuHeaderFocusEvent) {
  const { originalEvent, focusOnNext, selfCheck } = event
  const panelElement = (originalEvent.currentTarget as Element).closest('[data-pc-section="panel"]')
  const header = selfCheck
    ? (findSingle(panelElement!, '[data-pc-section="header"]') as HTMLElement | null)
    : focusOnNext
      ? findNextHeader(panelElement)
      : findPrevHeader(panelElement)

  header
    ? changeFocusedHeader(originalEvent, header)
    : focusOnNext
      ? onHeaderHomeKey(originalEvent)
      : onHeaderEndKey(originalEvent)
}

function changeActiveItem(event: MouseEvent | KeyboardEvent, item: MenuItem, selfActive = false) {
  if (!isItemDisabled(item)) {
    const active = isItemActive(item)
    const eventName = !active
      ? 'panel-open'
      : 'panel-close'

    activeItem.value = selfActive
      ? item
      : activeItem.value && equals(item, activeItem.value)
        ? null
        : item

    if (props.multiple) {
      // activeItem and activeItems should be separated because it should be only one focused root item
      if (activeItems.value.some(subItem => equals(item, subItem))) {
        activeItems.value = activeItems.value.filter(subItem => !equals(item, subItem))
      }
      else {
        activeItems.value.push(item)
      }
    }

    changeExpandedKeys({ item, expanded: !active })
    emit(eventName, { originalEvent: event, item })
  }
}

function changeExpandedKeys({ item, expanded = false }: PanelMenuItemToggleEvent) {
  if (props.expandedKeys) {
    const _keys = { ...props.expandedKeys }

    // NB: MenuItem.key is `string | undefined`; the original indexed unconditionally
    // (undefined key would no-op against a real object) — `!` preserves that.
    if (expanded)
      _keys[item.key!] = true
    else delete _keys[item.key!]

    emit('update:expandedKeys', _keys)
  }
}

function changeFocusedHeader(event: Event, element: HTMLElement | null) {
  element && focus(element)
}

function getMenuItemProps(item: MenuItem, index: number) {
  return {
    icon: mergeProps(
      {
        class: [
          base.cx('headerIcon'),
          getItemProp(item, 'icon'),
        ],
      },
      getPTOptions('headerIcon', item, index),
    ),
    label: mergeProps(
      {
        class: base.cx('headerLabel'),
      },
      getPTOptions('headerLabel', item, index),
    ),
  }
}
</script>

<template>
  <div :id="$id" :class="base.cx('root')" v-bind="base.ptmi('root')">
    <template v-for="(item, index) of model" :key="getPanelKey(index)">
      <div v-if="isItemVisible(item)" :style="getItemProp(item, 'style')" :class="[base.cx('panel'), getItemProp(item, 'class')]" v-bind="base.ptm('panel')">
        <div
          :id="getHeaderId(index)"
          :class="[base.cx('header', { item }), getItemProp(item, 'headerClass')]"
          :tabindex="isItemDisabled(item) ? -1 : tabindex"
          role="button"
          :aria-label="getItemLabel(item)"
          :aria-expanded="isItemActive(item)"
          :aria-controls="getContentId(index)"
          :aria-disabled="isItemDisabled(item)"
          v-bind="getPTOptions('header', item, index)"
          :data-p-active="isItemActive(item)"
          :data-p-disabled="isItemDisabled(item)"
          @click="onHeaderClick($event, item)"
          @keydown="onHeaderKeyDown($event, item)"
        >
          <div :class="base.cx('headerContent')" v-bind="getPTOptions('headerContent', item, index)">
            <template v-if="!$slots.item">
              <a :href="getItemProp(item, 'url')" :class="base.cx('headerLink')" :tabindex="-1" v-bind="getPTOptions('headerLink', item, index)">
                <slot v-if="getItemProp(item, 'items')" name="submenuicon" :active="isItemActive(item)">
                  <component :is="isItemActive(item) ? ChevronDownIcon : ChevronRightIcon" :class="base.cx('submenuIcon')" v-bind="getPTOptions('submenuIcon', item, index)" />
                </slot>
                <component :is="$slots.headericon" v-if="$slots.headericon" :item="item" :class="[base.cx('headerIcon'), getItemProp(item, 'icon')]" />
                <span v-else-if="getItemProp(item, 'icon')" :class="[base.cx('headerIcon'), getItemProp(item, 'icon')]" v-bind="getPTOptions('headerIcon', item, index)" />
                <span :class="base.cx('headerLabel')" v-bind="getPTOptions('headerLabel', item, index)">{{ getItemLabel(item) }}</span>
              </a>
            </template>
            <component :is="$slots.item" v-else :item="item" :root="true" :active="isItemActive(item)" :hasSubmenu="isItemGroup(item)" :label="getItemLabel(item)" :props="getMenuItemProps(item, index)" />
          </div>
        </div>
        <transition name="p-collapsible" v-bind="base.ptm('transition')">
          <div v-show="isItemActive(item)" :id="getContentId(index)" :class="base.cx('contentContainer')" role="region" :aria-labelledby="getHeaderId(index)" v-bind="base.ptm('contentContainer')">
            <div :class="base.cx('contentWrapper')" v-bind="base.ptm('contentWrapper')">
              <div v-if="getItemProp(item, 'items')" :class="base.cx('content')" v-bind="base.ptm('content')">
                <PanelMenuList
                  :panel-id="getPanelId(index)"
                  :items="getItemProp(item, 'items')"
                  :templates="$slots"
                  :expanded-keys="expandedKeys"
                  :pt="pt"
                  :unstyled="unstyled"
                  @item-toggle="changeExpandedKeys"
                  @header-focus="updateFocusedHeader"
                />
              </div>
            </div>
          </div>
        </transition>
      </div>
    </template>
  </div>
</template>
