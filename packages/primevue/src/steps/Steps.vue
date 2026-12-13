<script setup lang="ts">
import type { PropType } from 'vue'
import { find, findSingle } from '@primeuix/utils/dom'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import StepsStyle from 'primevue/steps/style'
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
    type: Array as PropType<any[]>,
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
// `$params.state`/`$data` surface.
const d_activeStep = ref(props.activeStep)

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

function disabled(item: any) {
  return typeof item.disabled === 'function'
    ? item.disabled()
    : item.disabled
}

function isItemDisabled(item: any, index: number) {
  return disabled(item) || (props.readonly && !isActive(index))
}

const exposed: Record<string, any> = { isActive, isItemDisabled }

const base = useBaseComponent(props, {
  style: StepsStyle,
  state,
  exposed,
})

function getPTOptions(key: string, item: any, index: number) {
  return base.ptm(key, {
    context: {
      item,
      index,
      active: isActive(index),
      disabled: isItemDisabled(item, index),
    },
  })
}

function onItemClick(event: any, item: any, index: number) {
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

function onItemKeydown(event: any, item: any) {
  switch (event.code) {
    case 'ArrowRight': {
      navigateToNextItem(event.target)
      event.preventDefault()
      break
    }

    case 'ArrowLeft': {
      navigateToPrevItem(event.target)
      event.preventDefault()
      break
    }

    case 'Home': {
      navigateToFirstItem(event.target)
      event.preventDefault()
      break
    }

    case 'End': {
      navigateToLastItem(event.target)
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

function navigateToNextItem(target: any) {
  const nextItem = findNextItem(target)

  nextItem && setFocusToMenuitem(target, nextItem)
}

function navigateToPrevItem(target: any) {
  const prevItem = findPrevItem(target)

  prevItem && setFocusToMenuitem(target, prevItem)
}

function navigateToFirstItem(target: any) {
  const firstItem = findFirstItem(target)

  firstItem && setFocusToMenuitem(target, firstItem)
}

function navigateToLastItem(target: any) {
  const lastItem = findLastItem(target)

  lastItem && setFocusToMenuitem(target, lastItem)
}

function findNextItem(item: any) {
  const nextItem = item.parentElement.nextElementSibling

  return nextItem ? nextItem.children[0] : null
}

function findPrevItem(item: any) {
  const prevItem = item.parentElement.previousElementSibling

  return prevItem ? prevItem.children[0] : null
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

function setFocusToMenuitem(target: any, focusableItem: any) {
  target.tabIndex = '-1'
  focusableItem.tabIndex = '0'
  focusableItem.focus()
}

function visible(item: any) {
  return typeof item.visible === 'function'
    ? item.visible()
    : item.visible !== false
}

function label(item: any) {
  return typeof item.label === 'function'
    ? item.label()
    : item.label
}

function getMenuItemProps(item: any, index: number) {
  return {
    action: mergeProps(
      {
        class: base.cx('itemLink'),
        onClick: ($event: any) => onItemClick($event, item),
        onKeyDown: ($event: any) => onItemKeydown($event, item),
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
          @keydown="onItemKeydown($event, item, index)"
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
