<script setup lang="ts">
import { $dt } from '@primeuix/styled'
import { find, findSingle, focus } from '@primeuix/utils/dom'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import PlusIcon from '@primevue/icons/plus'
import Button from 'primevue/button'
import SpeedDialStyle from 'primevue/speeddial/style'
import vTooltip from 'primevue/tooltip'
import { computed, onBeforeUnmount, onMounted, provide, reactive, ref, watch } from 'vue'

defineOptions({
  name: 'SpeedDial',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseSpeedDial.vue props (verbatim — <script setup> has no props inheritance)
  model: null,
  visible: {
    type: Boolean,
    default: false,
  },
  direction: {
    type: String,
    default: 'up',
  },
  transitionDelay: {
    type: Number,
    default: 30,
  },
  type: {
    type: String,
    default: 'linear',
  },
  radius: {
    type: Number,
    default: 0,
  },
  mask: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  hideOnClickOutside: {
    type: Boolean,
    default: true,
  },
  buttonClass: null,
  maskStyle: null,
  maskClass: null,
  showIcon: {
    type: String,
    default: undefined,
  },
  hideIcon: {
    type: String,
    default: undefined,
  },
  rotateAnimation: {
    type: Boolean,
    default: true,
  },
  tooltipOptions: null,
  style: null,
  class: null,
  buttonProps: {
    type: Object,
    default() {
      return { rounded: true }
    },
  },
  actionButtonProps: {
    type: Object,
    default() {
      return { severity: 'secondary', rounded: true, size: 'small' }
    },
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

const emit = defineEmits([
  'click',
  'show',
  'hide',
  'focus',
  'blur',
])

// Set fix value for SSR. (Original: module-scope const — a non-mutated
// primitive, so a per-instance copy is behaviorally identical.)
const Math_PI = 3.14159265358979

// Mirrors the original's `data()` state. The reactive mirror backs the
// facade's `$data` / PT `state` context (SpeedDial.d.ts declares
// SpeedDialState { id, d_visible, isItemClicked, focused, focusedOptionIndex }
// — `id` excluded because the original $data never carried it; the facade
// exposes `$id` separately). `focused` is dead in the original (assigned once
// by data(), never read) but is part of SpeedDialState → kept as a ref.
const d_visible = ref(props.visible)
const isItemClicked = ref(false)
const focused = ref(false)
const focusedOptionIndex = ref<number | string | null>(-1)
const state = reactive({
  d_visible,
  isItemClicked,
  focused,
  focusedOptionIndex,
})

// The original's mutable instance fields (root-level custom options) →
// closure lets. `container`/`list` are set through the containerRef/listRef
// template refs; `documentClickListener` through bind/unbind.
let documentClickListener: any = null
let container: any = null
let list: any = null

// SpeedDialStyle's root class map reads `instance.d_visible` through the
// caller's facade → styleExposed (Dialog `maximized` precedent). The public
// methods (onClick/show/hide — SpeedDial.spec calls them through wrapper.vm)
// stay top-level setup bindings and are deliberately NOT in `exposed` (VTU
// reads `exposed` before setupState).
const styleExposed: Record<string, any> = { d_visible }

const base = useBaseComponent(props, {
  style: SpeedDialStyle,
  state,
  exposed: styleExposed,
})

// Provide topology mirrors BaseSpeedDial's provide() ($pcSpeedDial/
// $parentInstance: this) via the hostInstance facade.
provide('$pcSpeedDial', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { $id } = base

const containerClass = computed(() => {
  return [
    base.cx('root'),
    props.class,
  ]
})

const focusedOptionId = computed(() => {
  return focusedOptionIndex.value !== -1
    ? focusedOptionIndex.value
    : null
})

watch(() => props.visible, (newValue) => {
  d_visible.value = newValue
})

onMounted(() => {
  if (props.type !== 'linear') {
    const button = findSingle(container, '[data-pc-name="pcbutton"]') as HTMLElement
    const firstItem = findSingle(list, '[data-pc-section="item"]') as HTMLElement

    if (button && firstItem) {
      const wDiff = Math.abs(button.offsetWidth - firstItem.offsetWidth)
      const hDiff = Math.abs(button.offsetHeight - firstItem.offsetHeight)

      list.style.setProperty($dt('item.diff.x').name, `${wDiff / 2}px`)
      list.style.setProperty($dt('item.diff.y').name, `${hDiff / 2}px`)
    }
  }

  if (props.hideOnClickOutside) {
    bindDocumentClickListener()
  }
})

onBeforeUnmount(() => {
  unbindDocumentClickListener()
})

function getPTOptions(id: any, key: string) {
  return base.ptm(key, {
    context: {
      active: isItemActive(id),
      hidden: !d_visible.value,
    },
  })
}

function onFocus(event: any) {
  emit('focus', event)
}

function onBlur(event: any) {
  focusedOptionIndex.value = -1
  emit('blur', event)
}

function onItemClick(e: any, item: any) {
  if (isItemDisabled(item)) {
    e.preventDefault()

    return
  }

  if (item.command) {
    item.command({ originalEvent: e, item })
  }

  hide()

  isItemClicked.value = true
  e.preventDefault()
}

function onClick(event: any) {
  d_visible.value
    ? hide()
    : show()
  isItemClicked.value = true
  emit('click', event)
}

function show() {
  d_visible.value = true
  emit('show')
}

function hide() {
  d_visible.value = false
  emit('hide')
}

function calculateTransitionDelay(index: number) {
  const length = props.model.length
  const visible = d_visible.value

  return (visible
    ? index
    : length - index - 1) * props.transitionDelay
}

function onTogglerKeydown(event: any) {
  switch (event.code) {
    case 'ArrowDown':
    case 'ArrowLeft':
      onTogglerArrowDown(event)

      break

    case 'ArrowUp':
    case 'ArrowRight':
      onTogglerArrowUp(event)

      break

    case 'Escape':
      onEscapeKey()

      break

    default:
      break
  }
}

function onKeyDown(event: any) {
  switch (event.code) {
    case 'ArrowDown':
      onArrowDown(event)
      break

    case 'ArrowUp':
      onArrowUp(event)
      break

    case 'ArrowLeft':
      onArrowLeft(event)
      break

    case 'ArrowRight':
      onArrowRight(event)
      break

    case 'Enter':
    case 'NumpadEnter':
    case 'Space':
      onEnterKey(event)
      break

    case 'Escape':
      onEscapeKey(event)
      break

    case 'Home':
      onHomeKey(event)
      break

    case 'End':
      onEndKey(event)
      break

    default:
      break
  }
}

function onTogglerArrowUp(event: any) {
  show()
  navigatePrevItem(event)

  event.preventDefault()
}

function onTogglerArrowDown(event: any) {
  show()
  navigateNextItem(event)

  event.preventDefault()
}

function onEnterKey(event: any) {
  const items = find(container, '[data-pc-section="item"]')
  const itemIndex = [...items].findIndex(item => item.id === focusedOptionIndex.value)
  const buttonEl = findSingle(container, 'button')

  onItemClick(event, props.model[itemIndex])
  onBlur(event)

  buttonEl && focus(buttonEl as HTMLElement)
}

function onEscapeKey() {
  hide()

  const buttonEl = findSingle(container, 'button')

  buttonEl && focus(buttonEl as HTMLElement)
}

function onArrowUp(event: any) {
  if (props.direction === 'down') {
    navigatePrevItem(event)
  }
  else {
    navigateNextItem(event)
  }
}

function onArrowDown(event: any) {
  if (props.direction === 'down') {
    navigateNextItem(event)
  }
  else {
    navigatePrevItem(event)
  }
}

function onArrowLeft(event: any) {
  const leftValidDirections = ['left', 'up-right', 'down-left']
  const rightValidDirections = ['right', 'up-left', 'down-right']

  if (leftValidDirections.includes(props.direction)) {
    navigateNextItem(event)
  }
  else if (rightValidDirections.includes(props.direction)) {
    navigatePrevItem(event)
  }
  else {
    navigatePrevItem(event)
  }
}

function onArrowRight(event: any) {
  const leftValidDirections = ['left', 'up-right', 'down-left']
  const rightValidDirections = ['right', 'up-left', 'down-right']

  if (leftValidDirections.includes(props.direction)) {
    navigateNextItem(event)
  }
  else if (rightValidDirections.includes(props.direction)) {
    navigatePrevItem(event)
  }
  else {
    navigateNextItem(event)
  }
}

function onEndKey(event: any) {
  event.preventDefault()

  focusedOptionIndex.value = -1
  navigatePrevItem(event)
}

function onHomeKey(event: any) {
  event.preventDefault()

  focusedOptionIndex.value = -1
  navigateNextItem(event)
}

function navigateNextItem(event: any) {
  const optionIndex = findNextOptionIndex(focusedOptionIndex.value)

  changeFocusedOptionIndex(optionIndex)

  event.preventDefault()
}

function navigatePrevItem(event: any) {
  const optionIndex = findPrevOptionIndex(focusedOptionIndex.value)

  changeFocusedOptionIndex(optionIndex)

  event.preventDefault()
}

function changeFocusedOptionIndex(index: any) {
  const items = find(container, '[data-pc-section="item"]')
  const filteredItems = [...items].filter(item => item.getAttribute('data-p-disabled') !== 'true')

  if (filteredItems[index]) {
    focusedOptionIndex.value = filteredItems[index].getAttribute('id')
    const buttonEl = findSingle(filteredItems[index], '[type="button"]')

    buttonEl && focus(buttonEl as HTMLElement)
  }
}

function findPrevOptionIndex(index: any) {
  const items = find(container, '[data-pc-section="item"]')
  const filteredItems = [...items].filter(item => item.getAttribute('data-p-disabled') !== 'true')
  const newIndex = index === -1
    ? filteredItems[filteredItems.length - 1].id
    : index
  let matchedOptionIndex = filteredItems.findIndex(link => link.getAttribute('id') === newIndex)

  matchedOptionIndex = index === -1
    ? filteredItems.length - 1
    : matchedOptionIndex - 1

  return matchedOptionIndex
}

function findNextOptionIndex(index: any) {
  const items = find(container, '[data-pc-section="item"]')
  const filteredItems = [...items].filter(item => item.getAttribute('data-p-disabled') !== 'true')
  const newIndex = index === -1
    ? filteredItems[0].id
    : index
  let matchedOptionIndex = filteredItems.findIndex(link => link.getAttribute('id') === newIndex)

  matchedOptionIndex = index === -1
    ? 0
    : matchedOptionIndex + 1

  return matchedOptionIndex
}

function calculatePointStyle(index: number) {
  const type = props.type

  if (type !== 'linear') {
    const length = props.model.length
    const radius = props.radius || length * 20

    if (type === 'circle') {
      const step = (2 * Math_PI) / length

      return {
        left: `calc(${radius * Math.cos(step * index)}px + ${$dt('item.diff.x', '0px').variable})`,
        top: `calc(${radius * Math.sin(step * index)}px + ${$dt('item.diff.y', '0px').variable})`,
      }
    }
    else if (type === 'semi-circle') {
      const direction = props.direction
      const step = Math_PI / (length - 1)
      const x = `calc(${radius * Math.cos(step * index)}px + ${$dt('item.diff.x', '0px').variable})`
      const y = `calc(${radius * Math.sin(step * index)}px + ${$dt('item.diff.y', '0px').variable})`

      if (direction === 'up') {
        return { left: x, bottom: y }
      }
      else if (direction === 'down') {
        return { left: x, top: y }
      }
      else if (direction === 'left') {
        return { right: y, top: x }
      }
      else if (direction === 'right') {
        return { left: y, top: x }
      }
    }
    else if (type === 'quarter-circle') {
      const direction = props.direction
      const step = Math_PI / (2 * (length - 1))
      const x = `calc(${radius * Math.cos(step * index)}px + ${$dt('item.diff.x', '0px').variable})`
      const y = `calc(${radius * Math.sin(step * index)}px + ${$dt('item.diff.y', '0px').variable})`

      if (direction === 'up-left') {
        return { right: x, bottom: y }
      }
      else if (direction === 'up-right') {
        return { left: x, bottom: y }
      }
      else if (direction === 'down-left') {
        return { right: y, top: x }
      }
      else if (direction === 'down-right') {
        return { left: y, top: x }
      }
    }
  }

  return {}
}

function getItemStyle(index: number) {
  const transitionDelay = calculateTransitionDelay(index)
  const pointStyle = calculatePointStyle(index)

  return {
    transitionDelay: `${transitionDelay}ms`,
    ...pointStyle,
  }
}

function bindDocumentClickListener() {
  if (!documentClickListener) {
    documentClickListener = (event: any) => {
      if (d_visible.value && isOutsideClicked(event)) {
        hide()
      }

      isItemClicked.value = false
    }

    document.addEventListener('click', documentClickListener)
  }
}

function unbindDocumentClickListener() {
  if (documentClickListener) {
    document.removeEventListener('click', documentClickListener)
    documentClickListener = null
  }
}

function isOutsideClicked(event: any) {
  return container && !(container.isSameNode(event.target) || container.contains(event.target) || isItemClicked.value)
}

function isItemVisible(item: any) {
  return typeof item.visible === 'function'
    ? item.visible()
    : item.visible !== false
}

function isItemDisabled(item: any) {
  return typeof item.disabled === 'function'
    ? item.disabled()
    : !!item.disabled
}

function isItemActive(id: any) {
  return id === focusedOptionId.value
}

function containerRef(el: any) {
  container = el
}

function listRef(el: any) {
  list = el
}
</script>

<template>
  <div :ref="containerRef" :class="containerClass" :style="[style, base.sx('root')]" v-bind="base.ptmi('root')">
    <slot name="button" :visible="d_visible" :toggle-callback="onClick">
      <Button
        :class="[base.cx('pcButton'), buttonClass]"
        :disabled="disabled"
        :aria-expanded="d_visible"
        :aria-haspopup="true"
        :aria-controls="d_visible ? `${$id}_list` : undefined"
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        :unstyled="unstyled"
        v-bind="buttonProps"
        :pt="base.ptm('pcButton')"
        @click="onClick($event)"
        @keydown="onTogglerKeydown"
      >
        <template #icon="slotProps">
          <slot name="icon" :visible="d_visible">
            <component :is="hideIcon ? 'span' : PlusIcon" v-if="d_visible && !!hideIcon" :class="[hideIcon, slotProps.class]" v-bind="base.ptm('pcButton').icon" data-pc-section="icon" />
            <component :is="showIcon ? 'span' : PlusIcon" v-else :class="[d_visible && !!hideIcon ? hideIcon : showIcon, slotProps.class]" v-bind="base.ptm('pcButton').icon" data-pc-section="icon" />
          </slot>
        </template>
      </Button>
    </slot>
    <ul :id="`${$id}_list`" :ref="listRef" :class="base.cx('list')" :style="base.sx('list')" role="menu" tabindex="-1" v-bind="base.ptm('list')" @focus="onFocus" @blur="onBlur" @keydown="onKeyDown">
      <template v-for="(item, index) of model" :key="index">
        <li
          v-if="isItemVisible(item)"
          :id="`${$id}_${index}`"
          :class="base.cx('item', { id: `${$id}_${index}`, item })"
          :style="getItemStyle(Number(index))"
          role="none"
          :aria-disabled="isItemDisabled(item)"
          :data-p-active="isItemActive(`${$id}_${index}`)"
          :data-p-disabled="isItemDisabled(item) || false"
          v-bind="getPTOptions(`${$id}_${index}`, 'item')"
        >
          <template v-if="!$slots.item">
            <Button
              v-tooltip:[tooltipOptions]="{ value: item.label, disabled: !tooltipOptions }"
              :tabindex="-1"
              role="menuitem"
              :class="base.cx('pcAction', { item })"
              :aria-label="item.label"
              :disabled="disabled || isItemDisabled(item)"
              :unstyled="unstyled"
              v-bind="actionButtonProps"
              :pt="getPTOptions(`${$id}_${index}`, 'pcAction')"
              @click="onItemClick($event, item)"
            >
              <template v-if="item.icon" #icon="slotProps">
                <slot name="itemicon" :item="item" :class="slotProps.class">
                  <span :class="[item.icon, slotProps.class]" v-bind="getPTOptions(`${$id}_${index}`, 'actionIcon')" />
                </slot>
              </template>
            </Button>
          </template>
          <component :is="$slots.item" v-else :item="item" :on-click="(event: any) => onItemClick(event, item)" :toggle-callback="(event: any) => onItemClick(event, item)" />
        </li>
      </template>
    </ul>
  </div>
  <Transition name="p-overlay-mask">
    <div v-if="mask && d_visible" :class="[base.cx('mask'), maskClass]" :style="maskStyle" v-bind="base.ptm('mask')" />
  </Transition>
</template>
