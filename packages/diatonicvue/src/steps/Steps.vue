<script setup lang="ts">
import type { MenuItem } from 'diatonicvue/menuitem'
import type { PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { find, findSingle } from 'diatonicuix/utils/dom'
import StepsStyle from 'diatonicvue/steps/style'
import { mergeProps, onMounted, provide, reactive, ref, watch } from 'vue'

defineOptions({
  name: 'Steps',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  id: {
    type: String,
  },
  model: {
    type: Array as PropType<MenuItem[]>,
    default: null,
  },
  readonly: {
    type: Boolean,
    default: true,
  },
  activeStep: {
    type: Number,
    default: 0,
  },
})

const emit = defineEmits(['update:activeStep', 'step-change'])

// Mirrors the original's `data() { d_activeStep }`. Rides `state` for the
// `$params.state`/`$data` surface. `undefined` is in the domain: the keydown
// path calls onItemClick without an index, and the `index !==
// d_activeStep.value` branch then assigns it (the Tabs/Stepper
// `ref<... | undefined>` scalar-state family pattern).
const d_activeStep = ref<number | undefined>(props.activeStep)

const state = reactive({ d_activeStep })

watch(() => props.activeStep, (newValue) => {
  d_activeStep.value = newValue
})

// Template ref — the original's `this.$refs.list`.
const list = ref()

// Style-exposed predicates first (StepsStyle's `item` class callback CALLS
// `instance.isActive(index)`/`instance.isItemDisabled(item, index)` through
// the facade; `isItemDisabled` needs `disabled`).
function isActive(index: number) {
  return index === d_activeStep.value
}

function disabled(item: MenuItem) {
  return typeof item.disabled === 'function'
    ? item.disabled()
    : item.disabled
}

function isItemDisabled(item: MenuItem, index: number) {
  return disabled(item) || (props.readonly && !isActive(index))
}

const exposed: Record<string, unknown> = { isActive, isItemDisabled }

const base = useBaseComponent(props, {
  style: StepsStyle,
  state,
  exposed,
})

function getPTOptions(key: string, item: MenuItem, index: number) {
  return base.ptm(key, {
    context: {
      item,
      index,
      active: isActive(index),
      disabled: isItemDisabled(item, index),
    },
  })
}

function onItemClick(event: MouseEvent | KeyboardEvent, item: MenuItem, index?: number) {
  if (disabled(item) || props.readonly) {
    event.preventDefault()

    return
  }

  if (item.command) {
    item.command({
      originalEvent: event,
      item,
    })
  }

  if (index !== d_activeStep.value) {
    d_activeStep.value = index
    emit('update:activeStep', d_activeStep.value)
  }

  emit('step-change', {
    originalEvent: event,
    index,
  })
}

function onItemKeydown(event: KeyboardEvent, item: MenuItem) {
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

    case 'Tab':
      // no op
      break

    case 'Enter':
    case 'NumpadEnter':

    case 'Space': {
      onItemClick(event, item)
      event.preventDefault()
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

  return nextItem ? nextItem.children[0] as HTMLElement : null
}

function findPrevItem(item: HTMLElement): HTMLElement | null {
  const prevItem = item.parentElement!.previousElementSibling

  return prevItem ? prevItem.children[0] as HTMLElement : null
}

function findFirstItem() {
  const firstSibling = findSingle(list.value, '[data-pc-section="item"]')

  return firstSibling ? firstSibling.children[0] : null
}

function findLastItem() {
  const siblings = find(list.value, '[data-pc-section="item"]')

  return siblings
    ? siblings[siblings.length - 1].children[0]
    : null
}

function setFocusToMenuitem(target: HTMLElement, focusableItem: HTMLElement) {
  // NB: the original assigns the strings '-1'/'0' to `tabIndex`; the WebIDL
  // long conversion makes the numeric literals below runtime-identical (the
  // same file's onMounted already uses numeric 0).
  target.tabIndex = -1
  focusableItem.tabIndex = 0
  focusableItem.focus()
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

function getMenuItemProps(item: MenuItem, index: number) {
  return {
    action: mergeProps(
      {
        class: base.cx('itemLink'),
        onClick: ($event: MouseEvent) => onItemClick($event, item),
        onKeyDown: ($event: KeyboardEvent) => onItemKeydown($event, item),
      },
      getPTOptions('itemLink', item, index),
    ),
    step: mergeProps(
      {
        class: base.cx('itemNumber'),
      },
      getPTOptions('itemNumber', item, index),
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
  const firstItem = findFirstItem()

  firstItem && ((firstItem as HTMLElement).tabIndex = 0)
})

// Provide $pcSteps and $parentInstance (mirroring BaseSteps' provide topology)
provide('$pcSteps', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <nav :id="id" :class="base.cx('root')" v-bind="base.ptmi('root')">
    <ol ref="list" :class="base.cx('list')" v-bind="base.ptm('list')">
      <template v-for="(item, index) of model" :key="`${label(item)}_${index.toString()}`">
        <li
          v-if="visible(item)"
          :class="[base.cx('item', { item, index }), item.class]"
          :style="item.style"
          :aria-current="isActive(index) ? 'step' : undefined"
          v-bind="getPTOptions('item', item, index)"
          :data-p-active="isActive(index)"
          :data-p-disabled="isItemDisabled(item, index)"
          @click="onItemClick($event, item, index)"
          @keydown="onItemKeydown($event, item)"
        >
          <template v-if="!$slots.item">
            <span :class="base.cx('itemLink')" v-bind="getPTOptions('itemLink', item, index)">
              <span :class="base.cx('itemNumber')" v-bind="getPTOptions('itemNumber', item, index)">{{ index + 1 }}</span>
              <span :class="base.cx('itemLabel')" v-bind="getPTOptions('itemLabel', item, index)">{{ label(item) }}</span>
            </span>
          </template>
          <component :is="$slots.item" v-else :item="item" :index="index" :active="index === d_activeStep" :label="label(item)" :props="getMenuItemProps(item, index)" />
        </li>
      </template>
    </ol>
  </nav>
</template>
