<script setup lang="ts">
import type { MenuItem } from 'diatonicvue/menuitem'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import { resolve } from 'diatonicuix/utils/object'
import vRipple from 'diatonicvue/ripple'
import { computed, mergeProps } from 'vue'

defineOptions({
  name: 'Menuitem',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // The original's own props (verbatim — <script setup> has no props inheritance)
  item: null,
  templates: null,
  id: null,
  focusedOptionId: null,
  index: null,
})

const emit = defineEmits(['item-click', 'item-mousemove'])

// MenuStyle (resolved through the host walker below) reads
// `instance.disabled()` in its item callback; the exposed object is filled
// after the composable call. `id`/`focusedOptionId` are props and resolve
// natively through the facade.
const styleExposed: Record<string, unknown> = {}

// hostName: the original declares `hostName: 'Menu'` on itself — the
// composable's $getHostInstance walker resolves the Menu host's $style
// (no own `style:` option, exactly like the original).
const base = useBaseComponent(props, {
  hostName: 'Menu',
  exposed: styleExposed,
})

const dataP = computed(() => {
  return cn({
    focus: isItemFocused(),
    disabled: disabled(),
  })
})

Object.assign(styleExposed, { disabled })

function getItemProp(processedItem: MenuItem, name: string) {
  return processedItem && processedItem.item
    ? resolve(processedItem.item[name])
    : undefined
}

function getPTOptions(key: string) {
  return base.ptm(key, {
    context: {
      item: props.item,
      index: props.index,
      focused: isItemFocused(),
      disabled: disabled(),
    },
  })
}

function isItemFocused() {
  return props.focusedOptionId === props.id
}

function onItemClick(event: MouseEvent) {
  const command = getItemProp(props.item, 'command')

  command && command({ originalEvent: event, item: props.item.item })
  emit('item-click', { originalEvent: event, item: props.item, id: props.id })
}

function onItemMouseMove(event: MouseEvent) {
  emit('item-mousemove', { originalEvent: event, item: props.item, id: props.id })
}

function visible() {
  return typeof props.item.visible === 'function'
    ? props.item.visible()
    : props.item.visible !== false
}

function disabled() {
  return typeof props.item.disabled === 'function'
    ? props.item.disabled()
    : props.item.disabled
}

function label() {
  return typeof props.item.label === 'function'
    ? props.item.label()
    : props.item.label
}

function getMenuItemProps(item: MenuItem) {
  return {
    action: mergeProps(
      {
        class: base.cx('itemLink'),
        tabindex: '-1',
      },
      getPTOptions('itemLink'),
    ),
    icon: mergeProps(
      {
        class: [
          base.cx('itemIcon'),
          item.icon,
        ],
      },
      getPTOptions('itemIcon'),
    ),
    label: mergeProps(
      {
        class: base.cx('itemLabel'),
      },
      getPTOptions('itemLabel'),
    ),
  }
}
</script>

<template>
  <li
    v-if="visible()"
    :id="id"
    :class="[base.cx('item'), item.class]"
    role="menuitem"
    :style="item.style"
    :aria-label="label()"
    :aria-disabled="disabled()"
    :data-p-focused="isItemFocused()"
    :data-p-disabled="disabled() || false"
    :data-p="dataP"
    v-bind="getPTOptions('item')"
  >
    <div :class="base.cx('itemContent')" :data-p="dataP" v-bind="getPTOptions('itemContent')" @click="onItemClick($event)" @mousemove="onItemMouseMove($event)">
      <template v-if="!templates.item">
        <a v-ripple :href="item.url" :class="base.cx('itemLink')" :target="item.target" tabindex="-1" v-bind="getPTOptions('itemLink')">
          <component :is="templates.itemicon" v-if="templates.itemicon" :item="item" :class="base.cx('itemIcon')" />
          <span v-else-if="item.icon" :class="[base.cx('itemIcon'), item.icon]" :data-p="dataP" v-bind="getPTOptions('itemIcon')" />
          <span :class="base.cx('itemLabel')" :data-p="dataP" v-bind="getPTOptions('itemLabel')">{{ label() }}</span>
        </a>
      </template>
      <component :is="templates.item" v-else-if="templates.item" :item="item" :label="label()" :props="getMenuItemProps(item)" />
    </div>
  </li>
</template>
