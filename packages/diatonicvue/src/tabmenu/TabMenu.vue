<script setup lang="ts">
import type { MenuItem } from 'diatonicvue/menuitem'
import type { PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { find, findSingle, getAttribute, getOffset, getWidth } from '@primeuix/utils/dom'
import vRipple from 'diatonicvue/ripple'
import TabMenuStyle from 'diatonicvue/tabmenu/style'
import { mergeProps, nextTick, onMounted, onUpdated, provide, reactive, ref, watch } from 'vue'

defineOptions({
  name: 'TabMenu',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  model: {
    type: Array as PropType<MenuItem[]>,
    default: null,
  },
  activeIndex: {
    type: Number,
    default: 0,
  },
  ariaLabelledby: {
    type: String,
    default: null,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['update:activeIndex', 'tab-change'])

// Mirrors the original's `data() { d_activeIndex }`. Rides `state` for the
// `$params.state`/`$data` surface.
const d_activeIndex = ref(props.activeIndex)

const state = reactive({ d_activeIndex })

// Template refs — the original's `this.$refs.nav`/`this.$refs.inkbar` (read
// by `updateInkBar`/navigation). The `ref="tab"`/`ref="tabLink"` in the
// template are dead refs the original never reads — kept unbound in the
// template for fidelity (binding them would trip unused-vars).
const nav = ref()
const inkbar = ref()

// Style-exposed members first (TabMenuStyle's `item` class callback reads
// `instance.d_activeIndex` as a PROPERTY and CALLS `instance.disabled(item)`
// through the facade). NB: `disabled` here resolves `item.disabled === true`
// (differs from the Steps family's truthiness check — kept per component).
function disabled(item: MenuItem) {
  return typeof item.disabled === 'function'
    ? item.disabled()
    : item.disabled === true
}

const exposed: Record<string, unknown> = { d_activeIndex, disabled }

const base = useBaseComponent(props, {
  style: TabMenuStyle,
  state,
  exposed,
})

watch(() => props.activeIndex, (newValue) => {
  d_activeIndex.value = newValue
  updateInkBar()
}, { flush: 'post' })

function getPTOptions(key: string, item: MenuItem, index: number) {
  return base.ptm(key, {
    context: {
      item,
      index,
    },
  })
}

function onItemClick(event: MouseEvent | KeyboardEvent, item: MenuItem, index: number) {
  if (disabled(item)) {
    event.preventDefault()

    return
  }

  if (item.command) {
    item.command({
      originalEvent: event,
      item,
    })
  }

  if (index !== d_activeIndex.value) {
    d_activeIndex.value = index
    emit('update:activeIndex', d_activeIndex.value)
  }

  emit('tab-change', {
    originalEvent: event,
    index,
  })
}

function onKeydownItem(event: KeyboardEvent, item: MenuItem, index: number) {
  switch (event.code) {
    case 'ArrowRight': {
      navigateToNextItem(event.target as HTMLElement)
      event.preventDefault()
      break
    }

    case 'ArrowLeft': {
      navigateToPrevItem(event.target as HTMLElement)
      event.preventDefault()
      break
    }

    case 'Home': {
      navigateToFirstItem(event.target as HTMLElement)
      event.preventDefault()
      break
    }

    case 'End': {
      navigateToLastItem(event.target as HTMLElement)
      event.preventDefault()
      break
    }

    case 'Space':
    case 'NumpadEnter':

    case 'Enter': {
      onItemClick(event, item, index)
      event.preventDefault()
      break
    }

    case 'Tab': {
      onTabKey()
      break
    }

    default:
      break
  }
}

function navigateToNextItem(target: HTMLElement) {
  const nextItem = findNextItem(target)

  nextItem && setFocusToMenuitem(target, nextItem)
}

function navigateToPrevItem(target: HTMLElement) {
  const prevItem = findPrevItem(target)

  prevItem && setFocusToMenuitem(target, prevItem)
}

function navigateToFirstItem(target: HTMLElement) {
  const firstItem = findFirstItem()

  firstItem && setFocusToMenuitem(target, firstItem as HTMLElement)
}

function navigateToLastItem(target: HTMLElement) {
  const lastItem = findLastItem()

  lastItem && setFocusToMenuitem(target, lastItem as HTMLElement)
}

function findNextItem(item: HTMLElement): HTMLElement | null {
  const nextItem = item.parentElement!.nextElementSibling

  return nextItem
    ? (getAttribute(nextItem, 'data-p-disabled') === true
        ? findNextItem(nextItem.children[0] as HTMLElement)
        : nextItem.children[0] as HTMLElement)
    : null
}

function findPrevItem(item: HTMLElement): HTMLElement | null {
  const prevItem = item.parentElement!.previousElementSibling

  return prevItem
    ? (getAttribute(prevItem, 'data-p-disabled') === true
        ? findPrevItem(prevItem.children[0] as HTMLElement)
        : prevItem.children[0] as HTMLElement)
    : null
}

function findFirstItem() {
  const firstSibling = findSingle(nav.value, '[data-pc-section="item"][data-p-disabled="false"]')

  return firstSibling ? firstSibling.children[0] : null
}

function findLastItem() {
  const siblings = find(nav.value, '[data-pc-section="item"][data-p-disabled="false"]')

  return siblings
    ? siblings[siblings.length - 1].children[0]
    : null
}

function findActiveItem() {
  const activeItem = findSingle(nav.value, '[data-pc-section="item"][data-p-disabled="false"][data-p-active="true"]')

  return activeItem ? activeItem.children[0] : null
}

function setFocusToMenuitem(target: HTMLElement, focusableItem: HTMLElement) {
  // NB: the original assigns the strings '-1'/'0' to `tabIndex`; the WebIDL
  // long conversion makes the numeric literals below runtime-identical (the
  // same file's onTabKey already uses numeric 0/-1).
  target.tabIndex = -1
  focusableItem.tabIndex = 0
  focusableItem.focus()
}

function onTabKey() {
  const activeItem = findSingle(nav.value, '[data-pc-section="item"][data-p-disabled="false"][data-p-active="true"]')
  const focusedItem = findSingle(nav.value, '[data-pc-section="itemlink"][tabindex="0"]')

  // NB: `activeItem.children[0]` is dereferenced before the null check
  // (original quirk — kept verbatim).
  if (focusedItem !== activeItem!.children[0]) {
    const focusedChild = focusedItem as HTMLElement

    activeItem && ((activeItem.children[0] as HTMLElement).tabIndex = 0)
    focusedChild.tabIndex = -1
  }
}

function visible(item: MenuItem) {
  return typeof item.visible === 'function'
    ? item.visible()
    : item.visible !== false
}

function label(item: MenuItem) {
  return typeof item.label === 'function'
    ? item.label()
    : item.label
}

function updateInkBar() {
  const tabs = nav.value.children
  let inkHighlighted = false

  for (let i = 0; i < tabs.length; i++) {
    const tab = tabs[i]

    if (getAttribute(tab, 'data-p-active')) {
      inkbar.value.style.width = `${getWidth(tab)}px`
      inkbar.value.style.left = `${(getOffset(tab).left as number) - (getOffset(nav.value).left as number)}px`
      inkHighlighted = true
    }
  }

  if (!inkHighlighted) {
    inkbar.value.style.width = '0px'
    inkbar.value.style.left = '0px'
  }
}

function getMenuItemProps(item: MenuItem, index: number) {
  return {
    action: mergeProps(
      {
        class: base.cx('itemLink'),
        tabindex: -1,
        onClick: ($event: MouseEvent) => onItemClick($event, item, index),
        onKeyDown: ($event: KeyboardEvent) => onKeydownItem($event, item, index),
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
    label: mergeProps(
      {
        class: base.cx('itemLabel'),
      },
      getPTOptions('itemLabel', item, index),
    ),
  }
}

onMounted(() => {
  nextTick(() => {
    updateInkBar()
  })

  const activeItem = findActiveItem()

  activeItem && ((activeItem as HTMLElement).tabIndex = 0)
})

onUpdated(() => {
  updateInkBar()
})

// Provide $pcTabMenu and $parentInstance (mirroring BaseTabMenu's provide
// topology)
provide('$pcTabMenu', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <ul ref="nav" :class="base.cx('tablist')" role="menubar" :aria-labelledby="ariaLabelledby" :aria-label="ariaLabel" v-bind="base.ptm('tablist')">
      <template v-for="(item, i) of model" :key="`${label(item)}_${i.toString()}`">
        <li
          v-if="visible(item)"
          ref="tab"
          :class="[base.cx('item', { item, index: i }), item.class]"
          role="presentation"
          v-bind="getPTOptions('item', item, i)"
          :data-p-active="d_activeIndex === i"
          :data-p-disabled="disabled(item)"
          @click="onItemClick($event, item, i)"
          @keydown="onKeydownItem($event, item, i)"
        >
          <template v-if="!$slots.item">
            <a ref="tabLink" v-ripple role="menuitem" :href="item.url" :class="base.cx('itemLink')" :target="item.target" :aria-label="label(item)" :aria-disabled="disabled(item)" :tabindex="-1" v-bind="getPTOptions('itemLink', item, i)">
              <component :is="$slots.itemicon" v-if="$slots.itemicon" :item="item" :class="base.cx('itemIcon')" />
              <span v-else-if="item.icon" :class="[base.cx('itemIcon'), item.icon]" v-bind="getPTOptions('itemIcon', item, i)" />
              <span :class="base.cx('itemLabel')" v-bind="getPTOptions('itemLabel', item, i)">{{ label(item) }}</span>
            </a>
          </template>
          <component :is="$slots.item" v-else :item="item" :index="i" :active="i === d_activeIndex" :label="label(item)" :props="getMenuItemProps(item, i)" />
        </li>
      </template>
      <li ref="inkbar" role="none" :class="base.cx('activeBar')" v-bind="base.ptm('activeBar')" />
    </ul>
  </div>
</template>
