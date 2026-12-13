<script setup lang="ts">
import type { PropType } from 'vue'
import { find, findSingle } from '@primeuix/utils/dom'
import { resolve } from '@primeuix/utils/object'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import vRipple from 'primevue/ripple'
import vTooltip from 'primevue/tooltip'
import { computed, mergeProps, reactive, ref } from 'vue'

defineOptions({
  name: 'DockSub',
})

const props = defineProps({
  ...baseComponentProps,
  position: {
    type: String,
    default: 'bottom',
  },
  model: {
    type: Array as PropType<any[]>,
    default: null,
  },
  templates: {
    type: null,
    default: null,
  },
  tooltipOptions: {
    type: null,
  },
  menuId: {
    type: String,
    default: null,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
  ariaLabelledby: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['focus', 'blur'])

// Mirrors the original's `data() { currentIndex, focused,
// focusedOptionIndex }`. Rides `state` for the `$params.state`/`$data`
// surface. NB: `focusedOptionIndex` is DECLARED as -1 but assigned string
// item ids in `changeFocusedOptionIndex` (original quirk) → `any`.
const currentIndex = ref(-3)
const focused = ref(false)
const focusedOptionIndex = ref<any>(-1)

const state = reactive({ currentIndex, focused, focusedOptionIndex })

// Template ref — the original's `this.$refs.list`.
const list = ref()

// DockSub extends BaseComponent directly and declares `hostName: 'Dock'` —
// the host walker resolves Dock's $style through the `$parentInstance`
// chain (ToastMessage/MegaMenuSub precedent) → no own style, no style
// loading. DockStyle's `item` class callback reads `instance.isItemActive`/
// `instance.disabled` through THIS facade (DockSub calls `cx('item')`
// itself) → both in `exposed`. Declared before the `useBaseComponent` call
// (function declarations hoist; order kept explicit for readability).
function isItemActive(id: any) {
  return id === focusedOptionIndex.value
}

function disabled(item: any) {
  return typeof item.disabled === 'function'
    ? item.disabled()
    : item.disabled
}

const exposed: Record<string, any> = { isItemActive, disabled }

const base = useBaseComponent(props, {
  hostName: 'Dock',
  state,
  exposed,
})

const focusedOptionId = computed(() => {
  return focusedOptionIndex.value !== -1
    ? focusedOptionIndex.value
    : null
})

const idx = computed(() => {
  return props.menuId || base.$id.value
})

function getItemId(index: number) {
  return `${idx.value}_${index}`
}

function getItemProp(processedItem: any, name: string) {
  return processedItem && processedItem.item
    ? resolve(processedItem.item[name])
    : undefined
}

function getPTOptions(key: string, item: any, index: number) {
  return base.ptm(key, {
    context: {
      index,
      item,
      active: isItemActive(getItemId(index)),
    },
  })
}

function isSameMenuItem(event: any) {
  return event.currentTarget && (event.currentTarget.isSameNode(event.target) || event.currentTarget.isSameNode(event.target.closest('[data-pc-section="item"]')))
}

function onListMouseLeave() {
  currentIndex.value = -3
}

function onItemMouseEnter(index: number) {
  currentIndex.value = index
}

function onItemClick(event: any, processedItem: any) {
  if (isSameMenuItem(event)) {
    const command = getItemProp(processedItem, 'command')

    command && command({ originalEvent: event, item: processedItem.item })
  }
}

function onListFocus(event: any) {
  focused.value = true
  changeFocusedOptionIndex(0)
  emit('focus', event)
}

function onListBlur(event: any) {
  focused.value = false
  focusedOptionIndex.value = -1
  emit('blur', event)
}

function onListKeyDown(event: any) {
  switch (event.code) {
    case 'ArrowDown': {
      if (props.position === 'left' || props.position === 'right')
        onArrowDownKey()
      event.preventDefault()
      break
    }

    case 'ArrowUp': {
      if (props.position === 'left' || props.position === 'right')
        onArrowUpKey()
      event.preventDefault()
      break
    }

    case 'ArrowRight': {
      if (props.position === 'top' || props.position === 'bottom')
        onArrowDownKey()
      event.preventDefault()
      break
    }

    case 'ArrowLeft': {
      if (props.position === 'top' || props.position === 'bottom')
        onArrowUpKey()
      event.preventDefault()
      break
    }

    case 'Home': {
      onHomeKey()
      event.preventDefault()
      break
    }

    case 'End': {
      onEndKey()
      event.preventDefault()
      break
    }

    case 'Enter':
    case 'NumpadEnter':

    case 'Space': {
      onSpaceKey(event)
      event.preventDefault()
      break
    }

    default:
      break
  }
}

function onArrowDownKey() {
  const optionIndex = findNextOptionIndex(focusedOptionIndex.value)

  changeFocusedOptionIndex(optionIndex)
}

function onArrowUpKey() {
  const optionIndex = findPrevOptionIndex(focusedOptionIndex.value)

  changeFocusedOptionIndex(optionIndex)
}

function onHomeKey() {
  changeFocusedOptionIndex(0)
}

function onEndKey() {
  changeFocusedOptionIndex(find(list.value, 'li[data-pc-section="item"][data-p-disabled="false"]').length - 1)
}

function onSpaceKey() {
  const element = findSingle(list.value, `li[id="${`${focusedOptionIndex.value}`}"]`) as HTMLElement
  const anchorElement = element && (findSingle(element, '[data-pc-section="itemlink"]') as HTMLElement)

  anchorElement
    ? anchorElement.click()
    : element && element.click()
}

function findNextOptionIndex(index: any) {
  const menuitems = find(list.value, 'li[data-pc-section="item"][data-p-disabled="false"]')
  const matchedOptionIndex = [...menuitems].findIndex(link => link.id === index)

  return matchedOptionIndex > -1
    ? matchedOptionIndex + 1
    : 0
}

function findPrevOptionIndex(index: any) {
  const menuitems = find(list.value, 'li[data-pc-section="item"][data-p-disabled="false"]')
  const matchedOptionIndex = [...menuitems].findIndex(link => link.id === index)

  return matchedOptionIndex > -1
    ? matchedOptionIndex - 1
    : 0
}

function changeFocusedOptionIndex(index: number) {
  const menuitems = find(list.value, 'li[data-pc-section="item"][data-p-disabled="false"]')

  const order = index >= menuitems.length
    ? menuitems.length - 1
    : index < 0
      ? 0
      : index

  focusedOptionIndex.value = menuitems[order].getAttribute('id')
}

function getMenuItemProps(item: any, index: number) {
  return {
    action: mergeProps(
      {
        tabindex: -1,
        class: base.cx('itemLink'),
      },
      getPTOptions('itemLink', item, index),
    ),
    icon: mergeProps(
      {
        class: [
          base.cx('itemIcon'),
          item.icon,
        ],
      },
      getPTOptions('itemIcon', item, index),
    ),
  }
}
</script>

<template>
  <div :class="base.cx('listContainer')" v-bind="base.ptm('listContainer')">
    <ul
      :id="idx"
      ref="list"
      :class="base.cx('list')"
      role="menu"
      :aria-orientation="position === 'bottom' || position === 'top' ? 'horizontal' : 'vertical'"
      :aria-activedescendant="focused ? focusedOptionId : undefined"
      :tabindex="tabindex"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      v-bind="base.ptm('list')"
      @focus="onListFocus"
      @blur="onListBlur"
      @keydown="onListKeyDown"
      @mouseleave="onListMouseLeave"
    >
      <template v-for="(processedItem, index) of model" :key="index">
        <li
          :id="getItemId(index)"
          :class="base.cx('item', { processedItem, id: getItemId(index) })"
          role="menuitem"
          :aria-label="processedItem.label"
          :aria-disabled="disabled(processedItem)"
          v-bind="getPTOptions('item', processedItem, index)"
          :data-p-focused="isItemActive(getItemId(index))"
          :data-p-disabled="disabled(processedItem) || false"
          @click="onItemClick($event, processedItem)"
          @mouseenter="onItemMouseEnter(index)"
        >
          <div :class="base.cx('itemContent')" v-bind="getPTOptions('itemContent', processedItem, index)">
            <template v-if="!templates.item">
              <a
                v-tooltip:[tooltipOptions]="{ value: processedItem.label, disabled: !tooltipOptions }"
                :href="processedItem.url"
                :class="base.cx('itemLink')"
                :target="processedItem.target"
                tabindex="-1"
                v-bind="getPTOptions('itemLink', processedItem, index)"
              >
                <!-- TODO: icon deprecated since v4.0 -->
                <template v-if="!templates.icon && !templates.itemicon">
                  <span v-ripple :class="[base.cx('itemIcon'), processedItem.icon]" v-bind="getPTOptions('itemIcon', processedItem, index)" />
                </template>
                <component :is="templates.icon || templates.itemicon" v-else :item="processedItem" :class="base.cx('itemIcon')" />
              </a>
            </template>
            <component :is="templates.item" v-else :item="processedItem" :index="index" :label="processedItem.label" :props="getMenuItemProps(processedItem, index)" />
          </div>
        </li>
      </template>
    </ul>
  </div>
</template>
