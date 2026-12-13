<script setup lang="ts">
import { findSingle, focus, getAttribute } from '@primeuix/utils/dom'
import { equals, isNotEmpty, resolve } from '@primeuix/utils/object'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import ChevronDownIcon from '@primevue/icons/chevrondown'
import ChevronRightIcon from '@primevue/icons/chevronright'
import PanelMenuStyle from 'primevue/panelmenu/style'
import { mergeProps, provide, ref } from 'vue'
import PanelMenuList from './PanelMenuList.vue'

defineOptions({
  name: 'PanelMenu',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BasePanelMenu.vue props (verbatim — <script setup> has no props inheritance)
  model: {
    type: Array,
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
const styleExposed: Record<string, any> = {}

const base = useBaseComponent(props, { style: PanelMenuStyle, exposed: styleExposed })

// Provide $pcPanelMenu and $parentInstance (mirroring BasePanelMenu's provide topology)
provide('$pcPanelMenu', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { $id } = base

// Mirrors the original's `data()` state.
const activeItem = ref<any>(null)
const activeItems = ref<any[]>([])

Object.assign(styleExposed, {
  isItemActive,
  isItemDisabled,
})

function getItemProp(item: any, name: string) {
  return item
    ? resolve(item[name])
    : undefined
}

function getItemLabel(item: any) {
  return getItemProp(item, 'label')
}

function getPTOptions(key: string, item: any, index: number) {
  return base.ptm(key, {
    context: {
      index,
      active: isItemActive(item),
      focused: isItemFocused(item),
      disabled: isItemDisabled(item),
    },
  })
}

function isItemActive(item: any) {
  return props.expandedKeys
    ? props.expandedKeys[getItemProp(item, 'key')]
    : props.multiple
      ? activeItems.value.some(subItem => equals(item, subItem))
      : equals(item, activeItem.value)
}

function isItemVisible(item: any) {
  return getItemProp(item, 'visible') !== false
}

function isItemDisabled(item: any) {
  return getItemProp(item, 'disabled')
}

function isItemFocused(item: any) {
  return equals(item, activeItem.value)
}

function isItemGroup(item: any) {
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

function onHeaderClick(event: any, item: any) {
  if (isItemDisabled(item)) {
    event.preventDefault()

    return
  }

  if (item.command) {
    item.command({ originalEvent: event, item })
  }

  changeActiveItem(event, item)
  focus(event.currentTarget)
}

function onHeaderKeyDown(event: any, item: any) {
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

function onHeaderArrowDownKey(event: any) {
  const rootList = getAttribute(event.currentTarget, 'data-p-active') === true
    ? findSingle(event.currentTarget.nextElementSibling, '[data-pc-section="rootlist"]')
    : null

  rootList
    ? focus(rootList as HTMLElement)
    : updateFocusedHeader({ originalEvent: event, focusOnNext: true })
  event.preventDefault()
}

function onHeaderArrowUpKey(event: any) {
  const prevHeader = findPrevHeader(event.currentTarget.parentElement) || findLastHeader()
  const rootList = getAttribute(prevHeader, 'data-p-active') === true
    ? findSingle(prevHeader.nextElementSibling, '[data-pc-section="rootlist"]')
    : null

  rootList
    ? focus(rootList as HTMLElement)
    : updateFocusedHeader({ originalEvent: event, focusOnNext: false })
  event.preventDefault()
}

function onHeaderHomeKey(event: any) {
  changeFocusedHeader(event, findFirstHeader())
  event.preventDefault()
}

function onHeaderEndKey(event: any) {
  changeFocusedHeader(event, findLastHeader())
  event.preventDefault()
}

function onHeaderEnterKey(event: any, item: any) {
  const headerAction = findSingle(event.currentTarget, '[data-pc-section="headerlink"]') as HTMLElement

  headerAction
    ? headerAction.click()
    : onHeaderClick(event, item)
  event.preventDefault()
}

function findNextHeader(panelElement: any, selfCheck = false): any {
  const nextPanelElement = selfCheck ? panelElement : panelElement.nextElementSibling
  const headerElement = findSingle(nextPanelElement, '[data-pc-section="header"]')

  return headerElement
    ? (getAttribute(headerElement, 'data-p-disabled')
        ? findNextHeader(headerElement.parentElement)
        : headerElement)
    : null
}

function findPrevHeader(panelElement: any, selfCheck = false): any {
  const prevPanelElement = selfCheck ? panelElement : panelElement.previousElementSibling
  const headerElement = findSingle(prevPanelElement, '[data-pc-section="header"]')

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

function updateFocusedHeader(event: any) {
  const { originalEvent, focusOnNext, selfCheck } = event
  const panelElement = originalEvent.currentTarget.closest('[data-pc-section="panel"]')
  const header = selfCheck
    ? findSingle(panelElement, '[data-pc-section="header"]')
    : focusOnNext
      ? findNextHeader(panelElement)
      : findPrevHeader(panelElement)

  header
    ? changeFocusedHeader(originalEvent, header)
    : focusOnNext
      ? onHeaderHomeKey(originalEvent)
      : onHeaderEndKey(originalEvent)
}

function changeActiveItem(event: any, item: any, selfActive = false) {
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

function changeExpandedKeys({ item, expanded = false }: any) {
  if (props.expandedKeys) {
    const _keys = { ...props.expandedKeys }

    if (expanded)
      _keys[item.key] = true
    else delete _keys[item.key]

    emit('update:expandedKeys', _keys)
  }
}

function changeFocusedHeader(event: any, element: any) {
  element && focus(element)
}

function getMenuItemProps(item: any, index: number) {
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
            <component :is="$slots.item" v-else :item="item" :root="true" :active="isItemActive(item)" :has-submenu="isItemGroup(item)" :label="getItemLabel(item)" :props="getMenuItemProps(item, index)" />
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
