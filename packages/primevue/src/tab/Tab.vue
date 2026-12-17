<script setup lang="ts">
import { cn } from '@primeuix/utils'
import { findSingle, focus, getAttribute } from '@primeuix/utils/dom'
import { equals } from '@primeuix/utils/object'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import vRipple from 'primevue/ripple'
import TabStyle from 'primevue/tab/style'
import { computed, inject, mergeProps, provide } from 'vue'

defineOptions({
  name: 'Tab',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseTab.vue props (verbatim — <script setup> has no props inheritance)
  value: {
    type: [String, Number],
    default: undefined,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  as: {
    type: [String, Object],
    default: 'BUTTON',
  },
  asChild: {
    type: Boolean,
    default: false,
  },
})

// The Tabs host ($pcTabs) and the enclosing TabList ($pcTabList) — required
// injects, exactly like the original's `inject: ['$pcTabs', '$pcTabList']`.
const $pcTabs = inject<any>('$pcTabs')
const $pcTabList = inject<any>('$pcTabList')

// TabStyle's root callback reads instance.active through the facade; the
// exposed object is filled after the composable call (the computeds below
// are hoisted refs defined after it).
const styleExposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { style: TabStyle, exposed: styleExposed })

// Provide $pcTab and $parentInstance (mirroring BaseTab's provide topology)
provide('$pcTab', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const active = computed(() => {
  return equals($pcTabs?.d_value, props.value)
})
const id = computed(() => {
  return `${$pcTabs?.$id}_tab_${props.value}`
})
const ariaControls = computed(() => {
  return `${$pcTabs?.$id}_tabpanel_${props.value}`
})
const asAttrs = computed(() => {
  return props.as === 'BUTTON'
    ? { type: 'button', disabled: props.disabled }
    : undefined
})
const a11yAttrs = computed(() => {
  return {
    'id': id.value,
    'tabindex': active.value
      ? $pcTabs.tabindex
      : -1,
    'role': 'tab',
    'aria-selected': active.value,
    'aria-controls': ariaControls.value,
    'data-pc-name': 'tab',
    'data-p-disabled': props.disabled,
    'data-p-active': active.value,
    'onFocus': onFocus,
    'onKeydown': onKeydown,
  }
})
const ptParams = computed(() => {
  return {
    context: {
      active: active.value,
    },
  }
})
const attrs = computed(() => {
  return mergeProps(asAttrs.value ?? {}, a11yAttrs.value, base.ptmi('root', ptParams.value))
})
const dataP = computed(() => {
  return cn({
    active: active.value,
  })
})

Object.assign(styleExposed, { active })

function onFocus() {
  $pcTabs.selectOnFocus && changeActiveValue()
}

function onClick() {
  changeActiveValue()
}

function onKeydown(event: any) {
  switch (event.code) {
    case 'ArrowRight':
      onArrowRightKey(event)
      break

    case 'ArrowLeft':
      onArrowLeftKey(event)
      break

    case 'Home':
      onHomeKey(event)
      break

    case 'End':
      onEndKey(event)
      break

    case 'PageDown':
      onPageDownKey(event)
      break

    case 'PageUp':
      onPageUpKey(event)
      break

    case 'Enter':
    case 'NumpadEnter':
    case 'Space':
      onEnterKey(event)
      break

    default:
      break
  }
}

function onArrowRightKey(event: any) {
  const nextTab = findNextTab(event.currentTarget)

  nextTab
    ? changeFocusedTab(event, nextTab)
    : onHomeKey(event)
  event.preventDefault()
}

function onArrowLeftKey(event: any) {
  const prevTab = findPrevTab(event.currentTarget)

  prevTab
    ? changeFocusedTab(event, prevTab)
    : onEndKey(event)
  event.preventDefault()
}

function onHomeKey(event: any) {
  const firstTab = findFirstTab()

  changeFocusedTab(event, firstTab)
  event.preventDefault()
}

function onEndKey(event: any) {
  const lastTab = findLastTab()

  changeFocusedTab(event, lastTab)
  event.preventDefault()
}

function onPageDownKey(event: any) {
  scrollInView(findLastTab())
  event.preventDefault()
}

function onPageUpKey(event: any) {
  scrollInView(findFirstTab())
  event.preventDefault()
}

function onEnterKey(_event: any) {
  changeActiveValue()
}

function findNextTab(tabElement: any, selfCheck = false): any {
  const element = selfCheck ? tabElement : tabElement.nextElementSibling

  return element
    ? (getAttribute(element, 'data-p-disabled') || getAttribute(element, 'data-pc-section') === 'activebar'
        ? findNextTab(element)
        : findSingle(element, '[data-pc-name="tab"]'))
    : null
}

function findPrevTab(tabElement: any, selfCheck = false): any {
  const element = selfCheck ? tabElement : tabElement.previousElementSibling

  return element
    ? (getAttribute(element, 'data-p-disabled') || getAttribute(element, 'data-pc-section') === 'activebar'
        ? findPrevTab(element)
        : findSingle(element, '[data-pc-name="tab"]'))
    : null
}

function findFirstTab() {
  return findNextTab($pcTabList.$refs.tabs.firstElementChild, true)
}

function findLastTab() {
  return findPrevTab($pcTabList.$refs.tabs.lastElementChild, true)
}

function changeActiveValue() {
  $pcTabs.updateValue(props.value)
}

function changeFocusedTab(event: any, element: any) {
  focus(element)
  scrollInView(element)
}

function scrollInView(element: any) {
  element?.scrollIntoView?.({ block: 'nearest' })
}
</script>

<template>
  <component :is="as" v-if="!asChild" v-ripple :class="base.cx('root')" :data-p="dataP" v-bind="attrs" @click="onClick">
    <slot />
  </component>
  <slot v-else :dataP="dataP" :class="base.cx('root')" :active="active" :a11yAttrs="a11yAttrs" :onClick="onClick" />
</template>
