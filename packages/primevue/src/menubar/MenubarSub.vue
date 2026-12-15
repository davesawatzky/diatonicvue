<script setup lang="ts">
import type { MenuItem } from 'primevue/menuitem'
import type { PropType } from 'vue'
import { isNotEmpty, resolve } from '@primeuix/utils/object'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import AngleDownIcon from '@primevue/icons/angledown'
import AngleRightIcon from '@primevue/icons/angleright'
import vRipple from 'primevue/ripple'
import { computed, mergeProps } from 'vue'

// Processed item shape built by Menubar.vue's createProcessedItems. Local per
// file on purpose: generate-dts.mjs walks src/ recursively and emits a .d.ts
// for every .ts file, so a shared aux module would add a new public surface
// path (apidoc ADDED risk).
interface MenubarProcessedItem {
  item: MenuItem
  index: number
  level: number
  key: string
  parent: Record<string, never> | MenubarProcessedItem
  parentKey: string
  items: MenubarProcessedItem[]
}

defineOptions({
  name: 'MenubarSub',
})

const props = defineProps({
  ...baseComponentProps,
  // The original's own props (verbatim — <script setup> has no props inheritance)
  items: {
    type: Array as PropType<MenubarProcessedItem[]>,
    default: null,
  },
  root: {
    type: Boolean,
    default: false,
  },
  popup: {
    type: Boolean,
    default: false,
  },
  mobileActive: {
    type: Boolean,
    default: false,
  },
  templates: {
    type: Object,
    default: null,
  },
  level: {
    type: Number,
    default: 0,
  },
  menuId: {
    type: String,
    default: null,
  },
  focusedItemId: {
    type: String,
    default: null,
  },
  activeItemPath: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['item-mouseenter', 'item-click', 'item-mousemove'])

// MenubarStyle (resolved through the host walker below) reads
// instance.isItemActive / isItemFocused / isItemDisabled in its item classes
// and instance.isItemActive in inlineStyles.submenu; the exposed object is
// filled after the composable call (the functions below are hoisted
// declarations).
const styleExposed: Record<string, unknown> = {}

// hostName: the original declares `hostName: 'Menubar'` on itself — the
// composable's $getHostInstance walker resolves the Menubar host's $style
// (no own `style:` option, exactly like the original). The original's dead
// `list: null` custom option (never read; a vestige of Menu.vue's list ref)
// is dropped — custom options are not part of the vm API.
const base = useBaseComponent(props, {
  hostName: 'Menubar',
  exposed: styleExposed,
})

Object.assign(styleExposed, {
  isItemActive,
  isItemFocused,
  isItemDisabled,
})

// NB: both computeds keep the original's (odd) names and semantics —
// `calculateAriaSetSize` returns the ARRAY of visible separator items (used
// by getAriaPosInset's inset math), not a size.
const calculateAriaSetSize = computed(() => {
  return props.items.filter(processedItem => isItemVisible(processedItem) && getItemProp(processedItem, 'separator'))
})
const getAriaSetSize = computed(() => {
  return props.items.filter(processedItem => isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')).length
})

function getItemId(processedItem: MenubarProcessedItem) {
  return `${props.menuId}_${processedItem.key}`
}

function getItemKey(processedItem: MenubarProcessedItem) {
  return getItemId(processedItem)
}

function getItemProp(processedItem: MenubarProcessedItem, name: string, params?: Record<string, unknown>) {
  return processedItem && processedItem.item
    ? resolve(processedItem.item[name], params)
    : undefined
}

function getItemLabel(processedItem: MenubarProcessedItem) {
  return getItemProp(processedItem, 'label')
}

function getItemLabelId(processedItem: MenubarProcessedItem) {
  return `${props.menuId}_${processedItem.key}_label`
}

function getPTOptions(processedItem: MenubarProcessedItem, index: number, key: string) {
  return base.ptm(key, {
    context: {
      item: processedItem.item,
      index,
      active: isItemActive(processedItem),
      focused: isItemFocused(processedItem),
      disabled: isItemDisabled(processedItem),
      level: props.level,
    },
  })
}

function isItemActive(processedItem: MenubarProcessedItem) {
  return props.activeItemPath.some((path: MenubarProcessedItem) => path.key === processedItem.key)
}

function isItemVisible(processedItem: MenubarProcessedItem) {
  return getItemProp(processedItem, 'visible') !== false
}

function isItemDisabled(processedItem: MenubarProcessedItem) {
  return getItemProp(processedItem, 'disabled')
}

function isItemFocused(processedItem: MenubarProcessedItem) {
  return props.focusedItemId === getItemId(processedItem)
}

function isItemGroup(processedItem: MenubarProcessedItem) {
  return isNotEmpty(processedItem.items)
}

function onItemClick(event: MouseEvent, processedItem: MenubarProcessedItem) {
  getItemProp(processedItem, 'command', { originalEvent: event, item: processedItem.item })
  emit('item-click', { originalEvent: event, processedItem, isFocus: true })
}

function onItemMouseEnter(event: MouseEvent, processedItem: MenubarProcessedItem) {
  emit('item-mouseenter', { originalEvent: event, processedItem })
}

function onItemMouseMove(event: MouseEvent, processedItem: MenubarProcessedItem) {
  emit('item-mousemove', { originalEvent: event, processedItem })
}

function getAriaPosInset(index: number) {
  return index - calculateAriaSetSize.value.slice(0, index).length + 1
}

function getMenuItemProps(processedItem: MenubarProcessedItem, index: number) {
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
        class: base.cx('itemLabel'),
      },
      getPTOptions(processedItem, index, 'itemLabel'),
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
  <ul :class="level === 0 ? base.cx('rootList') : base.cx('submenu')" v-bind="level === 0 ? base.ptm('rootList') : base.ptm('submenu')">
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
        :aria-setsize="getAriaSetSize"
        :aria-posinset="getAriaPosInset(index)"
        v-bind="getPTOptions(processedItem, index, 'item')"
        :data-p-active="isItemActive(processedItem)"
        :data-p-focused="isItemFocused(processedItem)"
        :data-p-disabled="isItemDisabled(processedItem)"
      >
        <div
          :class="base.cx('itemContent')"
          v-bind="getPTOptions(processedItem, index, 'itemContent')"
          @click="onItemClick($event, processedItem)"
          @mouseenter="onItemMouseEnter($event, processedItem)"
          @mousemove="onItemMouseMove($event, processedItem)"
        >
          <template v-if="!templates.item">
            <a v-ripple :href="getItemProp(processedItem, 'url')" :class="base.cx('itemLink')" :target="getItemProp(processedItem, 'target')" tabindex="-1" v-bind="getPTOptions(processedItem, index, 'itemLink')">
              <component :is="templates.itemicon" v-if="templates.itemicon" :item="processedItem.item" :class="base.cx('itemIcon')" />
              <span v-else-if="getItemProp(processedItem, 'icon')" :class="[base.cx('itemIcon'), getItemProp(processedItem, 'icon')]" v-bind="getPTOptions(processedItem, index, 'itemIcon')" />
              <span :id="getItemLabelId(processedItem)" :class="base.cx('itemLabel')" v-bind="getPTOptions(processedItem, index, 'itemLabel')">{{ getItemLabel(processedItem) }}</span>
              <template v-if="getItemProp(processedItem, 'items')">
                <component :is="templates.submenuicon" v-if="templates.submenuicon" :root="root" :active="isItemActive(processedItem)" :class="base.cx('submenuIcon')" />
                <component :is="root ? AngleDownIcon : AngleRightIcon" v-else :class="base.cx('submenuIcon')" v-bind="getPTOptions(processedItem, index, 'submenuIcon')" />
              </template>
            </a>
          </template>
          <component :is="templates.item" v-else :item="processedItem.item" :root="root" :hasSubmenu="!!getItemProp(processedItem, 'items')" :label="getItemLabel(processedItem)" :props="getMenuItemProps(processedItem, index)" />
        </div>
        <MenubarSub
          v-if="isItemVisible(processedItem) && isItemGroup(processedItem)"
          :id="`${getItemId(processedItem)}_list`"
          :menu-id="menuId"
          role="menu"
          :style="base.sx('submenu', true, { processedItem })"
          :focused-item-id="focusedItemId"
          :items="processedItem.items"
          :mobile-active="mobileActive"
          :active-item-path="activeItemPath"
          :templates="templates"
          :level="level + 1"
          :aria-labelledby="getItemLabelId(processedItem)"
          :pt="pt"
          :unstyled="unstyled"
          @item-click="$emit('item-click', $event)"
          @item-mouseenter="$emit('item-mouseenter', $event)"
          @item-mousemove="$emit('item-mousemove', $event)"
        />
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
