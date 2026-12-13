<script setup lang="ts">
import type { PropType } from 'vue'
import { isNotEmpty, resolve } from '@primeuix/utils/object'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import AngleDownIcon from '@primevue/icons/angledown'
import AngleRightIcon from '@primevue/icons/angleright'
import vRipple from 'primevue/ripple'
import { mergeProps } from 'vue'

defineOptions({
  name: 'MegaMenuSub',
})

const props = defineProps({
  ...baseComponentProps,
  // The original's own props (verbatim — <script setup> has no props inheritance)
  menuId: {
    type: String,
    default: null,
  },
  focusedItemId: {
    type: String,
    default: null,
  },
  horizontal: {
    type: Boolean,
    default: false,
  },
  submenu: {
    type: Object,
    default: null,
  },
  mobileActive: {
    type: Boolean,
    default: false,
  },
  items: {
    type: Array as PropType<any[]>,
    default: null,
  },
  level: {
    type: Number,
    default: 0,
  },
  templates: {
    type: Object,
    default: null,
  },
  activeItem: {
    type: Object,
    default: null,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
})

const emit = defineEmits(['item-click', 'item-mouseenter'])

// MegaMenuStyle (resolved through the host walker below) reads
// instance.isItemDisabled (submenuLabel), isItemActive/isItemFocused/
// isItemDisabled (item) and isItemGroup (column) through the caller's
// facade; the column callback's `instance.$parentInstance` resolves
// natively (facade internal target). The exposed object is filled after
// the composable call (the functions below are hoisted declarations).
const styleExposed: Record<string, any> = {}

// hostName: the original declares `hostName: 'MegaMenu'` on itself — the
// composable's $getHostInstance walker resolves the MegaMenu host's $style
// (no own `style:` option, exactly like the original). Self-recursion works
// via the filename-derived name (standard <script setup> behavior).
const base = useBaseComponent(props, {
  hostName: 'MegaMenu',
  exposed: styleExposed,
})

Object.assign(styleExposed, {
  isItemActive,
  isItemFocused,
  isItemDisabled,
  isItemGroup,
})

function getSubListId(processedItem: any) {
  return `${getItemId(processedItem)}_list`
}

function getSubListKey(processedItem: any) {
  return getSubListId(processedItem)
}

function getItemId(processedItem: any) {
  return `${props.menuId}_${processedItem.key}`
}

function getItemKey(processedItem: any) {
  return getItemId(processedItem)
}

function getItemProp(processedItem: any, name: string, params?: any) {
  return processedItem && processedItem.item
    ? resolve(processedItem.item[name], params)
    : undefined
}

function getItemLabel(processedItem: any) {
  return getItemProp(processedItem, 'label')
}

function getPTOptions(processedItem: any, index: number, key: string) {
  return base.ptm(key, {
    context: {
      item: processedItem.item,
      index,
      active: isItemActive(processedItem),
      focused: isItemFocused(processedItem),
      disabled: isItemDisabled(processedItem),
    },
  })
}

function isItemActive(processedItem: any) {
  return isNotEmpty(props.activeItem)
    ? props.activeItem.key === processedItem.key
    : false
}

function isItemVisible(processedItem: any) {
  return getItemProp(processedItem, 'visible') !== false
}

function isItemDisabled(processedItem: any) {
  return getItemProp(processedItem, 'disabled')
}

function isItemFocused(processedItem: any) {
  return props.focusedItemId === getItemId(processedItem)
}

function isItemGroup(processedItem: any) {
  return isNotEmpty(processedItem.items)
}

function onItemClick(event: any, processedItem: any) {
  getItemProp(processedItem, 'command', { originalEvent: event, item: processedItem.item })
  emit('item-click', { originalEvent: event, processedItem, isFocus: true })
}

function onItemMouseEnter(event: any, processedItem: any) {
  emit('item-mouseenter', { originalEvent: event, processedItem })
}

function getAriaSetSize() {
  return props.items.filter((processedItem: any) => isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')).length
}

function getAriaPosInset(index: number) {
  return index - props.items.slice(0, index).filter((processedItem: any) => isItemVisible(processedItem) && getItemProp(processedItem, 'separator')).length + 1
}

function getMenuItemProps(processedItem: any, index: number) {
  return {
    action: mergeProps(
      {
        class: base.cx('itemLink'),
        tabindex: -1,
      },
      getPTOptions(processedItem, index, 'itemLink'),
    ),
    icon: mergeProps(
      {
        class: [
          base.cx('itemIcon'),
          getItemProp(processedItem, 'icon'),
        ],
      },
      getPTOptions(processedItem, index, 'itemIcon'),
    ),
    label: mergeProps(
      {
        class: base.cx('label'),
      },
      getPTOptions(processedItem, index, 'label'),
    ),
    submenuicon: mergeProps(
      {
        class: base.cx('submenuIcon'),
      },
      getPTOptions(processedItem, index, 'submenuIcon'),
    ),
  }
}
</script>

<template>
  <ul :class="level === 0 ? base.cx('rootList') : base.cx('submenu')" :tabindex="tabindex" v-bind="level === 0 ? base.ptm('rootList') : base.ptm('submenu')">
    <li v-if="submenu" :class="[base.cx('submenuLabel', { submenu }), getItemProp(submenu, 'class')]" :style="getItemProp(submenu, 'style')" role="presentation" v-bind="base.ptm('submenuLabel')">
      {{ getItemLabel(submenu) }}
    </li>
    <template v-for="(processedItem, index) of items" :key="getItemKey(processedItem)">
      <li
        v-if="isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')"
        :id="getItemId(processedItem)"
        :style="getItemProp(processedItem, 'style')"
        :class="[base.cx('item', { processedItem }), getItemProp(processedItem, 'class')]"
        role="menuitem"
        :aria-label="getItemLabel(processedItem)"
        :aria-disabled="isItemDisabled(processedItem) || undefined"
        :aria-expanded="isItemGroup(processedItem) ? isItemActive(processedItem) : undefined"
        :aria-haspopup="isItemGroup(processedItem) && !getItemProp(processedItem, 'to') ? 'menu' : undefined"
        :aria-level="level + 1"
        :aria-setsize="getAriaSetSize()"
        :aria-posinset="getAriaPosInset(index)"
        v-bind="getPTOptions(processedItem, index, 'item')"
        :data-p-active="isItemActive(processedItem)"
        :data-p-focused="isItemFocused(processedItem)"
        :data-p-disabled="isItemDisabled(processedItem)"
      >
        <div :class="base.cx('itemContent')" v-bind="getPTOptions(processedItem, index, 'itemContent')" @click="onItemClick($event, processedItem)" @mouseenter="onItemMouseEnter($event, processedItem)">
          <template v-if="!templates.item">
            <a v-ripple :href="getItemProp(processedItem, 'url')" :class="base.cx('itemLink')" :target="getItemProp(processedItem, 'target')" tabindex="-1" v-bind="getPTOptions(processedItem, index, 'itemLink')">
              <component :is="templates.itemicon" v-if="templates.itemicon" :item="processedItem.item" :class="base.cx('itemIcon')" />
              <span v-else-if="getItemProp(processedItem, 'icon')" :class="[base.cx('itemIcon'), getItemProp(processedItem, 'icon')]" v-bind="getPTOptions(processedItem, index, 'itemIcon')" />
              <span :class="base.cx('itemLabel')" v-bind="getPTOptions(processedItem, index, 'itemLabel')">
                {{ getItemLabel(processedItem) }}
              </span>
              <template v-if="isItemGroup(processedItem)">
                <component :is="templates.submenuicon" v-if="templates.submenuicon" :active="isItemActive(processedItem)" :class="base.cx('submenuIcon')" v-bind="getPTOptions(processedItem, index, 'submenuIcon')" />
                <component :is="horizontal || mobileActive ? AngleDownIcon : AngleRightIcon" v-else :class="base.cx('submenuIcon')" v-bind="getPTOptions(processedItem, index, 'submenuIcon')" />
              </template>
            </a>
          </template>
          <component :is="templates.item" v-else :item="processedItem.item" :has-submenu="isItemGroup(processedItem)" :label="getItemLabel(processedItem)" :props="getMenuItemProps(processedItem, index)" />
        </div>
        <div v-if="isItemVisible(processedItem) && isItemGroup(processedItem)" :class="base.cx('overlay')" v-bind="base.ptm('overlay')">
          <div :class="base.cx('grid')" v-bind="base.ptm('grid')">
            <div v-for="col of processedItem.items" :key="getItemKey(col)" :class="base.cx('column', { processedItem })" v-bind="base.ptm('column')">
              <MegaMenuSub
                v-for="submenu of col"
                :id="getSubListId(submenu)"
                :key="getSubListKey(submenu)"
                :style="base.sx('submenu', true, { processedItem })"
                role="menu"
                :menu-id="menuId"
                :focused-item-id="focusedItemId"
                :submenu="submenu"
                :items="submenu.items"
                :templates="templates"
                :level="level + 1"
                :mobile-active="mobileActive"
                :pt="pt"
                :unstyled="unstyled"
                @item-click="$emit('item-click', $event)"
                @item-mouseenter="$emit('item-mouseenter', $event)"
              />
            </div>
          </div>
        </div>
      </li>
      <li
        v-if="isItemVisible(processedItem) && getItemProp(processedItem, 'separator')"
        :id="getItemId(processedItem)"
        :class="[base.cx('separator'), getItemProp(processedItem, 'class')]"
        :style="getItemProp(processedItem, 'style')"
        role="separator"
        v-bind="base.ptm('separator')"
      />
    </template>
  </ul>
</template>
