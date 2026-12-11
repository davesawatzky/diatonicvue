<script>
import { nestedPosition } from '@primeuix/utils/dom'
import { isNotEmpty, resolve } from '@primeuix/utils/object'
import BaseComponent from '@primevue/core/basecomponent'
import AngleRightIcon from '@primevue/icons/angleright'
import Ripple from 'primevue/ripple'
import { mergeProps } from 'vue'

export default {
  name: 'TieredMenuSub',
  hostName: 'TieredMenu',
  components: {
    AngleRightIcon,
  },
  directives: {
    ripple: Ripple,
  },
  extends: BaseComponent,
  props: {
    menuId: {
      type: String,
      default: null,
    },
    focusedItemId: {
      type: String,
      default: null,
    },
    items: {
      type: Array,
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
  },
  emits: ['item-click', 'item-mouseenter', 'item-mousemove'],
  container: null,
  methods: {
    getItemId(processedItem) {
      return `${this.menuId}_${processedItem.key}`
    },
    getItemKey(processedItem) {
      return this.getItemId(processedItem)
    },
    getItemProp(processedItem, name, params) {
      return processedItem && processedItem.item
        ? resolve(processedItem.item[name], params)
        : undefined
    },
    getItemLabel(processedItem) {
      return this.getItemProp(processedItem, 'label')
    },
    getItemLabelId(processedItem) {
      return `${this.menuId}_${processedItem.key}_label`
    },
    getPTOptions(processedItem, index, key) {
      return this.ptm(key, {
        context: {
          item: processedItem.item,
          index,
          active: this.isItemActive(processedItem),
          focused: this.isItemFocused(processedItem),
          disabled: this.isItemDisabled(processedItem),
        },
      })
    },
    isItemActive(processedItem) {
      return this.activeItemPath.some(path => path.key === processedItem.key)
    },
    isItemVisible(processedItem) {
      return this.getItemProp(processedItem, 'visible') !== false
    },
    isItemDisabled(processedItem) {
      return this.getItemProp(processedItem, 'disabled')
    },
    isItemFocused(processedItem) {
      return this.focusedItemId === this.getItemId(processedItem)
    },
    isItemGroup(processedItem) {
      return isNotEmpty(processedItem.items)
    },
    onEnter() {
      nestedPosition(this.container, this.level)
    },
    onItemClick(event, processedItem) {
      this.getItemProp(processedItem, 'command', { originalEvent: event, item: processedItem.item })
      this.$emit('item-click', { originalEvent: event, processedItem, isFocus: true })
    },
    onItemMouseEnter(event, processedItem) {
      this.$emit('item-mouseenter', { originalEvent: event, processedItem })
    },
    onItemMouseMove(event, processedItem) {
      this.$emit('item-mousemove', { originalEvent: event, processedItem })
    },
    getAriaSetSize() {
      return this.items.filter(processedItem => this.isItemVisible(processedItem) && !this.getItemProp(processedItem, 'separator')).length
    },
    getAriaPosInset(index) {
      return index - this.items.slice(0, index).filter(processedItem => this.isItemVisible(processedItem) && this.getItemProp(processedItem, 'separator')).length + 1
    },
    getMenuItemProps(processedItem, index) {
      return {
        action: mergeProps(
          {
            class: this.cx('itemLink'),
            tabindex: -1,
          },
          this.getPTOptions(processedItem, index, 'itemLink'),
        ),
        icon: mergeProps(
          {
            class: [
              this.cx('itemIcon'),
              this.getItemProp(processedItem, 'icon'),
            ],
          },
          this.getPTOptions(processedItem, index, 'itemIcon'),
        ),
        label: mergeProps(
          {
            class: this.cx('itemLabel'),
          },
          this.getPTOptions(processedItem, index, 'itemLabel'),
        ),
        submenuicon: mergeProps(
          {
            class: this.cx('submenuIcon'),
          },
          this.getPTOptions(processedItem, index, 'submenuIcon'),
        ),
      }
    },
    containerRef(el) {
      this.container = el
    },
  },
}
</script>

<template>
  <transition name="p-anchored-overlay" v-bind="ptm('menu.transition')" @enter="onEnter">
    <ul v-if="level === 0 ? true : visible" :ref="containerRef" :tabindex="tabindex">
      <template v-for="(processedItem, index) of items" :key="getItemKey(processedItem)">
        <li
          v-if="isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')"
          :id="getItemId(processedItem)"
          :style="getItemProp(processedItem, 'style')"
          :class="[cx('item', { processedItem }), getItemProp(processedItem, 'class')]"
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
            :class="cx('itemContent')"
            v-bind="getPTOptions(processedItem, index, 'itemContent')"
            @click="onItemClick($event, processedItem)"
            @mouseenter="onItemMouseEnter($event, processedItem)"
            @mousemove="onItemMouseMove($event, processedItem)"
          >
            <template v-if="!templates.item">
              <a v-ripple :href="getItemProp(processedItem, 'url')" :class="cx('itemLink')" :target="getItemProp(processedItem, 'target')" tabindex="-1" v-bind="getPTOptions(processedItem, index, 'itemLink')">
                <component :is="templates.itemicon" v-if="templates.itemicon" :item="processedItem.item" :class="cx('itemIcon')" />
                <span v-else-if="getItemProp(processedItem, 'icon')" :class="[cx('itemIcon'), getItemProp(processedItem, 'icon')]" v-bind="getPTOptions(processedItem, index, 'itemIcon')" />
                <span :id="getItemLabelId(processedItem)" :class="cx('itemLabel')" v-bind="getPTOptions(processedItem, index, 'itemLabel')">{{ getItemLabel(processedItem) }}</span>
                <template v-if="getItemProp(processedItem, 'items')">
                  <component :is="templates.submenuicon" v-if="templates.submenuicon" :class="cx('submenuIcon')" :active="isItemActive(processedItem)" v-bind="getPTOptions(processedItem, index, 'submenuIcon')" />
                  <AngleRightIcon v-else :class="cx('submenuIcon')" v-bind="getPTOptions(processedItem, index, 'submenuIcon')" />
                </template>
              </a>
            </template>
            <component :is="templates.item" v-else :item="processedItem.item" :has-submenu="!!getItemProp(processedItem, 'items')" :label="getItemLabel(processedItem)" :props="getMenuItemProps(processedItem, index)" />
          </div>
          <TieredMenuSub
            v-if="isItemVisible(processedItem) && isItemGroup(processedItem)"
            :id="`${getItemId(processedItem)}_list`"
            :class="cx('submenu')"
            :style="sx('submenu', true, { processedItem })"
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
            v-bind="ptm('submenu')"
            @item-click="$emit('item-click', $event)"
            @item-mouseenter="$emit('item-mouseenter', $event)"
            @item-mousemove="$emit('item-mousemove', $event)"
          />
        </li>
        <li
          v-if="isItemVisible(processedItem) && getItemProp(processedItem, 'separator')"
          :id="getItemId(processedItem)"
          :style="getItemProp(processedItem, 'style')"
          :class="[cx('separator'), getItemProp(processedItem, 'class')]"
          role="separator"
          v-bind="ptm('separator')"
        />
      </template>
    </ul>
  </transition>
</template>
