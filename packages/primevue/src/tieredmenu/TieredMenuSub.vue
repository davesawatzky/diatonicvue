<script setup lang="ts">
import type { MenuItem } from 'primevue/menuitem'
import type { ComponentPublicInstance, PropType } from 'vue'
import { nestedPosition } from '@primeuix/utils/dom'
import { isNotEmpty, resolve } from '@primeuix/utils/object'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import AngleRightIcon from '@primevue/icons/angleright'
import vRipple from 'primevue/ripple'
import { mergeProps } from 'vue'

// Processed item shape built by TieredMenu.vue's createProcessedItems.
// Local per file on purpose: generate-dts.mjs walks src/ recursively and
// emits a .d.ts for every .ts file, so a shared aux module would add a new
// public surface path (apidoc ADDED risk).
interface TieredMenuProcessedItem {
  item: MenuItem
  index: number
  level: number
  key: string
  parent: Record<string, never> | TieredMenuProcessedItem
  parentKey: string
  items: TieredMenuProcessedItem[]
}

defineOptions({
  name: 'TieredMenuSub',
})

// Props verbatim (own surface) — <script setup> has no props inheritance;
// `baseComponentProps` mirrors the BaseComponent backbone the original
// extends (the bare `null` defaults are an untyped-prop mirror, verbatim).
const props = defineProps({
  ...baseComponentProps,
  menuId: {
    type: String,
    default: null,
  },
  focusedItemId: {
    type: String,
    default: null,
  },
  items: {
    type: Array as PropType<TieredMenuProcessedItem[]>,
    default: null,
  },
  visible: {
    type: Boolean,
    default: false,
  },
  level: {
    type: Number,
    default: 0,
  },
  templates: {
    type: Object,
    default: null,
  },
  activeItemPath: {
    type: Object,
    default: null,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
})

const emit = defineEmits(['item-click', 'item-mouseenter', 'item-mousemove'])

// The original's root-level custom option — non-reactive instance property;
// per-instance closure let mirrors it (BlockUI `mask` precedent).
let container: HTMLElement | null = null

// TieredMenuStyle reads through THIS facade: the `submenu` inlineStyle calls
// `instance.isItemActive` and the `item` classes call `isItemActive`/
// `isItemFocused`/`isItemDisabled` (Sub calls sx/cx itself — DockSub
// precedent). Declared before the `useBaseComponent` call (function
// declarations hoist; order kept explicit for readability — DockSub
// precedent).
function isItemActive(processedItem: TieredMenuProcessedItem) {
  return props.activeItemPath.some((path: TieredMenuProcessedItem) => path.key === processedItem.key)
}

function isItemFocused(processedItem: TieredMenuProcessedItem) {
  return props.focusedItemId === getItemId(processedItem)
}

function isItemDisabled(processedItem: TieredMenuProcessedItem) {
  return getItemProp(processedItem, 'disabled')
}

const exposed: Record<string, unknown> = { isItemActive, isItemFocused, isItemDisabled }

const base = useBaseComponent(props, {
  // `hostName` host-walk — the original declares `hostName: 'TieredMenu'`
  // (no own style; TieredMenuStyle resolves from the TieredMenu host).
  hostName: 'TieredMenu',
  exposed,
})

function getItemId(processedItem: TieredMenuProcessedItem) {
  return `${props.menuId}_${processedItem.key}`
}

function getItemKey(processedItem: TieredMenuProcessedItem) {
  return getItemId(processedItem)
}

function getItemProp(processedItem: TieredMenuProcessedItem, name: string, params?: Record<string, unknown>) {
  return processedItem && processedItem.item
    ? resolve(processedItem.item[name], params)
    : undefined
}

function getItemLabel(processedItem: TieredMenuProcessedItem) {
  return getItemProp(processedItem, 'label')
}

function getItemLabelId(processedItem: TieredMenuProcessedItem) {
  return `${props.menuId}_${processedItem.key}_label`
}

function getPTOptions(processedItem: TieredMenuProcessedItem, index: number, key: string) {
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

function isItemVisible(processedItem: TieredMenuProcessedItem) {
  return getItemProp(processedItem, 'visible') !== false
}

function isItemGroup(processedItem: TieredMenuProcessedItem) {
  return isNotEmpty(processedItem.items)
}

function onEnter() {
  nestedPosition(container!, props.level)
}

function onItemClick(event: MouseEvent, processedItem: TieredMenuProcessedItem) {
  getItemProp(processedItem, 'command', { originalEvent: event, item: processedItem.item })
  emit('item-click', { originalEvent: event, processedItem, isFocus: true })
}

function onItemMouseEnter(event: MouseEvent, processedItem: TieredMenuProcessedItem) {
  emit('item-mouseenter', { originalEvent: event, processedItem })
}

function onItemMouseMove(event: MouseEvent, processedItem: TieredMenuProcessedItem) {
  emit('item-mousemove', { originalEvent: event, processedItem })
}

function getAriaSetSize() {
  return props.items.filter(processedItem => isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')).length
}

function getAriaPosInset(index: number) {
  return index - props.items.slice(0, index).filter(processedItem => isItemVisible(processedItem) && getItemProp(processedItem, 'separator')).length + 1
}

function getMenuItemProps(processedItem: TieredMenuProcessedItem, index: number) {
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

function containerRef(el: Element | ComponentPublicInstance | null) {
  container = el as HTMLElement | null
}
</script>

<template>
  <transition name="p-anchored-overlay" v-bind="base.ptm('menu.transition')" @enter="onEnter">
    <ul v-if="level === 0 ? true : visible" :ref="containerRef" :tabindex="tabindex">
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
                  <component :is="templates.submenuicon" v-if="templates.submenuicon" :class="base.cx('submenuIcon')" :active="isItemActive(processedItem)" v-bind="getPTOptions(processedItem, index, 'submenuIcon')" />
                  <AngleRightIcon v-else :class="base.cx('submenuIcon')" v-bind="getPTOptions(processedItem, index, 'submenuIcon')" />
                </template>
              </a>
            </template>
            <component :is="templates.item" v-else :item="processedItem.item" :hasSubmenu="!!getItemProp(processedItem, 'items')" :label="getItemLabel(processedItem)" :props="getMenuItemProps(processedItem, index)" />
          </div>
          <TieredMenuSub
            v-if="isItemVisible(processedItem) && isItemGroup(processedItem)"
            :id="`${getItemId(processedItem)}_list`"
            :class="base.cx('submenu')"
            :style="base.sx('submenu', true, { processedItem })"
            :aria-labelledby="getItemLabelId(processedItem)"
            role="menu"
            :menu-id="menuId"
            :focused-item-id="focusedItemId"
            :items="processedItem.items"
            :templates="templates"
            :active-item-path="activeItemPath"
            :level="level + 1"
            :visible="isItemActive(processedItem) && isItemGroup(processedItem)"
            :pt="pt"
            :unstyled="unstyled"
            v-bind="base.ptm('submenu')"
            @item-click="$emit('item-click', $event)"
            @item-mouseenter="$emit('item-mouseenter', $event)"
            @item-mousemove="$emit('item-mousemove', $event)"
          />
        </li>
        <li
          v-if="isItemVisible(processedItem) && getItemProp(processedItem, 'separator')"
          :id="getItemId(processedItem)"
          :style="getItemProp(processedItem, 'style')"
          :class="[base.cx('separator'), getItemProp(processedItem, 'class')]"
          role="separator"
          v-bind="base.ptm('separator')"
        />
      </template>
    </ul>
  </transition>
</template>
