<script setup lang="ts">
import type { MenuItem } from 'primevue/menuitem'
import type { ComponentPublicInstance, PropType } from 'vue'
import { nestedPosition } from '@primeuix/utils/dom'
import { isNotEmpty, resolve } from '@primeuix/utils/object'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import AngleRightIcon from '@primevue/icons/angleright'
import vRipple from 'primevue/ripple'
import { mergeProps } from 'vue'

// Processed item shape built by ContextMenu.vue's createProcessedItems.
// Local per file on purpose: generate-dts.mjs walks src/ recursively and
// emits a .d.ts for every .ts file, so a shared aux module would add a new
// public surface path (apidoc ADDED risk).
interface ContextMenuProcessedItem {
  item: MenuItem
  index: number
  level: number
  key: string
  parent: Record<string, never> | ContextMenuProcessedItem
  parentKey: string
  items: ContextMenuProcessedItem[]
}

defineOptions({
  name: 'ContextMenuSub',
})

const props = defineProps({
  ...baseComponentProps,
  // The original's own props (verbatim — <script setup> has no props inheritance)
  items: {
    type: Array as PropType<ContextMenuProcessedItem[]>,
    default: null,
  },
  menuId: {
    type: String,
    default: null,
  },
  focusedItemId: {
    type: String,
    default: null,
  },
  root: {
    type: Boolean,
    default: false,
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

// ContextMenuStyle's item callback reads isItemActive/isItemFocused/
// isItemDisabled through the caller's facade → styleExposed (MegaMenuSub
// precedent; the exposed object is filled after the composable call — the
// functions below are hoisted declarations).
const styleExposed: Record<string, unknown> = {}

// hostName: the original declares `hostName: 'ContextMenu'` on itself — the
// composable's $getHostInstance walker resolves the ContextMenu host's $style
// (no own `style:` option, exactly like the original). Self-recursion works
// via the filename-derived name (standard <script setup> behavior).
const base = useBaseComponent(props, {
  hostName: 'ContextMenu',
  exposed: styleExposed,
})

Object.assign(styleExposed, {
  isItemActive,
  isItemFocused,
  isItemDisabled,
})

// The original's `ref="container"` string ref read by onEnter via
// `this.$refs.container` → function ref (Menu containerRef precedent).
let container: HTMLElement | null = null

function containerRef(el: Element | ComponentPublicInstance | null) {
  container = el as HTMLElement | null
}

function getItemId(processedItem: ContextMenuProcessedItem) {
  return `${props.menuId}_${processedItem.key}`
}

function getItemKey(processedItem: ContextMenuProcessedItem) {
  return getItemId(processedItem)
}

function getItemProp(processedItem: ContextMenuProcessedItem, name: string, params?: Record<string, unknown>) {
  return processedItem && processedItem.item
    ? resolve(processedItem.item[name], params)
    : undefined
}

function getItemLabel(processedItem: ContextMenuProcessedItem) {
  return getItemProp(processedItem, 'label')
}

function getItemLabelId(processedItem: ContextMenuProcessedItem) {
  return `${props.menuId}_${processedItem.key}_label`
}

function getPTOptions(key: string, processedItem: ContextMenuProcessedItem, index: number) {
  return base.ptm(key, {
    context: {
      item: processedItem.item,
      active: isItemActive(processedItem),
      focused: isItemFocused(processedItem),
      disabled: isItemDisabled(processedItem),
      index,
    },
  })
}

function isItemActive(processedItem: ContextMenuProcessedItem) {
  return props.activeItemPath.some((path: ContextMenuProcessedItem) => path.key === processedItem.key)
}

function isItemVisible(processedItem: ContextMenuProcessedItem) {
  return getItemProp(processedItem, 'visible') !== false
}

function isItemDisabled(processedItem: ContextMenuProcessedItem) {
  return getItemProp(processedItem, 'disabled')
}

function isItemFocused(processedItem: ContextMenuProcessedItem) {
  return props.focusedItemId === getItemId(processedItem)
}

function isItemGroup(processedItem: ContextMenuProcessedItem) {
  return isNotEmpty(processedItem.items)
}

function onItemClick(event: MouseEvent, processedItem: ContextMenuProcessedItem) {
  getItemProp(processedItem, 'command', { originalEvent: event, item: processedItem.item })
  emit('item-click', { originalEvent: event, processedItem, isFocus: true })
}

function onItemMouseEnter(event: MouseEvent, processedItem: ContextMenuProcessedItem) {
  emit('item-mouseenter', { originalEvent: event, processedItem })
}

function onItemMouseMove(event: MouseEvent, processedItem: ContextMenuProcessedItem) {
  emit('item-mousemove', { originalEvent: event, processedItem, isFocus: true })
}

function getAriaSetSize() {
  return props.items.filter(processedItem => isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')).length
}

function getAriaPosInset(index: number) {
  return index - props.items.slice(0, index).filter(processedItem => isItemVisible(processedItem) && getItemProp(processedItem, 'separator')).length + 1
}

function onEnter() {
  nestedPosition(container!, props.level)
}

function getMenuItemProps(processedItem: ContextMenuProcessedItem, index: number) {
  return {
    action: mergeProps(
      {
        class: base.cx('itemLink'),
        tabindex: -1,
      },
      getPTOptions('itemLink', processedItem, index),
    ),
    icon: mergeProps(
      {
        class: [
          base.cx('itemIcon'),
          getItemProp(processedItem, 'icon'),
        ],
      },
      getPTOptions('itemIcon', processedItem, index),
    ),
    label: mergeProps(
      {
        class: base.cx('itemLabel'),
      },
      getPTOptions('itemLabel', processedItem, index),
    ),
    submenuicon: mergeProps(
      {
        class: base.cx('submenuIcon'),
      },
      getPTOptions('submenuicon', processedItem, index),
    ),
  }
}
</script>

<template>
  <transition name="p-anchored-overlay" v-bind="base.ptm('menu.transition')" @enter="onEnter">
    <ul v-if="root ? true : visible" :ref="containerRef" :tabindex="tabindex" v-bind="base.ptm('rootList')">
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
          v-bind="getPTOptions('item', processedItem, index)"
          :data-p-active="isItemActive(processedItem)"
          :data-p-focused="isItemFocused(processedItem)"
          :data-p-disabled="isItemDisabled(processedItem)"
        >
          <div
            :class="base.cx('itemContent')"
            v-bind="getPTOptions('itemContent', processedItem, index)"
            @click="onItemClick($event, processedItem)"
            @mouseenter="onItemMouseEnter($event, processedItem)"
            @mousemove="onItemMouseMove($event, processedItem)"
          >
            <template v-if="!templates.item">
              <a v-ripple :href="getItemProp(processedItem, 'url')" :class="base.cx('itemLink')" :target="getItemProp(processedItem, 'target')" tabindex="-1" v-bind="getPTOptions('itemLink', processedItem, index)">
                <component :is="templates.itemicon" v-if="templates.itemicon" :item="processedItem.item" :class="base.cx('itemIcon')" />
                <span v-else-if="getItemProp(processedItem, 'icon')" :class="[base.cx('itemIcon'), getItemProp(processedItem, 'icon')]" v-bind="getPTOptions('itemIcon', processedItem, index)" />
                <span :id="getItemLabelId(processedItem)" :class="base.cx('itemLabel')" v-bind="getPTOptions('itemLabel', processedItem, index)">{{ getItemLabel(processedItem) }}</span>
                <template v-if="getItemProp(processedItem, 'items')">
                  <component :is="templates.submenuicon" v-if="templates.submenuicon" :active="isItemActive(processedItem)" :class="base.cx('submenuIcon')" />
                  <AngleRightIcon v-else :class="base.cx('submenuIcon')" v-bind="getPTOptions('submenuicon', processedItem, index)" />
                </template>
              </a>
            </template>
            <component :is="templates.item" v-else :item="processedItem.item" :hasSubmenu="!!getItemProp(processedItem, 'items')" :label="getItemLabel(processedItem)" :props="getMenuItemProps(processedItem, index)" />
          </div>
          <ContextMenuSub
            v-if="isItemVisible(processedItem) && isItemGroup(processedItem)"
            :id="`${getItemId(processedItem)}_list`"
            role="menu"
            :class="base.cx('submenu')"
            :menu-id="menuId"
            :focused-item-id="focusedItemId"
            :items="processedItem.items"
            :templates="templates"
            :active-item-path="activeItemPath"
            :level="level + 1"
            :visible="isItemActive(processedItem) && isItemGroup(processedItem)"
            :pt="pt"
            :unstyled="unstyled"
            :aria-labelledby="getItemLabelId(processedItem)"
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
