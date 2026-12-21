<script setup lang="ts">
import type { PropType } from 'vue'
import type { PanelMenuProcessedItem } from './PanelMenuList.vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import ChevronRightIcon from '@diatonicvue/icons/chevronright'
import { isNotEmpty, resolve } from 'diatonicuix/utils/object'
import vRipple from 'diatonicvue/ripple'
import { mergeProps } from 'vue'

// Payload emitted by nested PanelMenuSub instances (item-toggle) — the same
// shape PanelMenuList.vue receives from this component (local per finding 11).
interface PanelMenuSubItemToggleEvent {
  processedItem: PanelMenuProcessedItem
  expanded: boolean
}

defineOptions({
  name: 'PanelMenuSub',
})

const props = defineProps({
  ...baseComponentProps,
  // The original's own props (verbatim — <script setup> has no props inheritance)
  panelId: {
    type: String,
    default: null,
  },
  focusedItemId: {
    type: String,
    default: null,
  },
  items: {
    type: Array as PropType<PanelMenuProcessedItem[]>,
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
  activeItemPath: {
    type: Object,
    default: null,
  },
  tabindex: {
    type: Number,
    default: -1,
  },
})

const emit = defineEmits(['item-toggle', 'item-mousemove'])

// PanelMenuStyle (resolved through the host walker below) reads
// instance.isItemFocused / instance.isItemDisabled in its item callback; the
// exposed object is filled after the composable call (the functions below are
// hoisted declarations).
const styleExposed: Record<string, unknown> = {}

// hostName: the original declares `hostName: 'PanelMenu'` on itself — the
// composable's $getHostInstance walker resolves the PanelMenu host's $style
// (no own `style:` option, exactly like the original). Self-recursion works
// via the filename-derived name (standard <script setup> behavior).
const base = useBaseComponent(props, {
  hostName: 'PanelMenu',
  exposed: styleExposed,
})

Object.assign(styleExposed, {
  isItemFocused,
  isItemDisabled,
})

function getItemId(processedItem: PanelMenuProcessedItem) {
  return `${props.panelId}_${processedItem.key}`
}

function getItemKey(processedItem: PanelMenuProcessedItem) {
  return getItemId(processedItem)
}

function getItemProp(processedItem: PanelMenuProcessedItem, name: string, params?: Record<string, unknown>) {
  return processedItem && processedItem.item
    ? resolve(processedItem.item[name], params)
    : undefined
}

function getItemLabel(processedItem: PanelMenuProcessedItem) {
  return getItemProp(processedItem, 'label')
}

function getPTOptions(key: string, processedItem: PanelMenuProcessedItem, index: number) {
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

function isItemActive(processedItem: PanelMenuProcessedItem) {
  return props.activeItemPath.some((path: PanelMenuProcessedItem) => path.key === processedItem.key)
}

function isItemVisible(processedItem: PanelMenuProcessedItem) {
  return getItemProp(processedItem, 'visible') !== false
}

function isItemDisabled(processedItem: PanelMenuProcessedItem) {
  return getItemProp(processedItem, 'disabled')
}

function isItemFocused(processedItem: PanelMenuProcessedItem) {
  return props.focusedItemId === getItemId(processedItem)
}

function isItemGroup(processedItem: PanelMenuProcessedItem) {
  return isNotEmpty(processedItem.items)
}

function onItemClick(event: MouseEvent, processedItem: PanelMenuProcessedItem) {
  getItemProp(processedItem, 'command', { originalEvent: event, item: processedItem.item })
  emit('item-toggle', { processedItem, expanded: !isItemActive(processedItem) })
}

function onItemToggle(event: PanelMenuSubItemToggleEvent) {
  emit('item-toggle', event)
}

function onItemMouseMove(event: MouseEvent, processedItem: PanelMenuProcessedItem) {
  emit('item-mousemove', { originalEvent: event, processedItem })
}

function getAriaSetSize() {
  return props.items.filter(processedItem => isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')).length
}

function getAriaPosInset(index: number) {
  return index - props.items.slice(0, index).filter(processedItem => isItemVisible(processedItem) && getItemProp(processedItem, 'separator')).length + 1
}

function getMenuItemProps(processedItem: PanelMenuProcessedItem, index: number) {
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
  <ul :class="base.cx('submenu')" :tabindex="tabindex">
    <template v-for="(processedItem, index) of items" :key="getItemKey(processedItem)">
      <li
        v-if="isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')"
        :id="getItemId(processedItem)"
        :class="[base.cx('item', { processedItem }), getItemProp(processedItem, 'class')]"
        :style="getItemProp(processedItem, 'style')"
        role="treeitem"
        :aria-label="getItemLabel(processedItem)"
        :aria-expanded="isItemGroup(processedItem) ? isItemActive(processedItem) : undefined"
        :aria-level="level + 1"
        :aria-setsize="getAriaSetSize()"
        :aria-posinset="getAriaPosInset(index)"
        v-bind="getPTOptions('item', processedItem, index)"
        :data-p-focused="isItemFocused(processedItem)"
        :data-p-disabled="isItemDisabled(processedItem)"
      >
        <div :class="base.cx('itemContent')" v-bind="getPTOptions('itemContent', processedItem, index)" @click="onItemClick($event, processedItem)" @mousemove="onItemMouseMove($event, processedItem)">
          <template v-if="!templates.item">
            <a v-ripple :href="getItemProp(processedItem, 'url')" :class="base.cx('itemLink')" :target="getItemProp(processedItem, 'target')" tabindex="-1" v-bind="getPTOptions('itemLink', processedItem, index)">
              <template v-if="isItemGroup(processedItem)">
                <component :is="templates.submenuicon" v-if="templates.submenuicon" :class="base.cx('submenuIcon')" :active="isItemActive(processedItem)" v-bind="getPTOptions('submenuIcon', processedItem, index)" />
                <component :is="isItemActive(processedItem) ? ChevronDownIcon : ChevronRightIcon" v-else :class="base.cx('submenuIcon')" v-bind="getPTOptions('submenuIcon', processedItem, index)" />
              </template>
              <component :is="templates.itemicon" v-if="templates.itemicon" :item="processedItem.item" :class="base.cx('itemIcon')" />
              <span v-else-if="getItemProp(processedItem, 'icon')" :class="[base.cx('itemIcon'), getItemProp(processedItem, 'icon')]" v-bind="getPTOptions('itemIcon', processedItem, index)" />
              <span :class="base.cx('itemLabel')" v-bind="getPTOptions('itemLabel', processedItem, index)">{{ getItemLabel(processedItem) }}</span>
            </a>
          </template>
          <component
            :is="templates.item"
            v-else
            :item="processedItem.item"
            :root="false"
            :active="isItemActive(processedItem)"
            :hasSubmenu="isItemGroup(processedItem)"
            :label="getItemLabel(processedItem)"
            :props="getMenuItemProps(processedItem, index)"
          />
        </div>
        <transition name="p-collapsible" v-bind="base.ptm('transition')">
          <div v-show="isItemActive(processedItem)" :class="base.cx('contentContainer')" v-bind="base.ptm('contentContainer')">
            <div :class="base.cx('contentWrapper')" v-bind="base.ptm('contentWrapper')">
              <PanelMenuSub
                v-if="isItemVisible(processedItem) && isItemGroup(processedItem)"
                :id="`${getItemId(processedItem)}_list`"
                role="group"
                :panel-id="panelId"
                :focused-item-id="focusedItemId"
                :items="processedItem.items"
                :level="level + 1"
                :templates="templates"
                :active-item-path="activeItemPath"
                :pt="pt"
                :unstyled="unstyled"
                v-bind="base.ptm('submenu')"
                @item-toggle="onItemToggle"
                @item-mousemove="$emit('item-mousemove', $event)"
              />
            </div>
          </div>
        </transition>
      </li>
      <li
        v-if="isItemVisible(processedItem) && getItemProp(processedItem, 'separator')"
        :style="getItemProp(processedItem, 'style')"
        :class="[base.cx('separator'), getItemProp(processedItem, 'class')]"
        role="separator"
        v-bind="base.ptm('separator')"
      />
    </template>
  </ul>
</template>
