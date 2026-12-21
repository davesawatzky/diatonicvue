<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import { findSingle, focus, getAttribute } from 'diatonicuix/utils/dom'
import { equals } from 'diatonicuix/utils/object'
import vRipple from 'diatonicvue/ripple'
import TabStyle from 'diatonicvue/tab/style'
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
// injects, exactly like the original's `inject: ['$pcTabs', '$pcTabList']` —
// boundary cast per the required-direct-read house pattern (AccordionPanel:53).
// PcTabsShape reads: d_value (Tabs' exposed/state channel), $id (facade
// target), tabindex/selectOnFocus (Tabs' props), updateValue (exposed).
// PcTabListShape: TabList's `tabs` string ref via the facade's $refs getter.
interface PcTabsShape {
  d_value?: string | number | undefined
  $id?: string | number
  tabindex?: number
  selectOnFocus?: boolean
  updateValue: (value: string | number | undefined) => void
}

interface PcTabListShape {
  $refs: {
    tabs: Element
  }
}

const $pcTabs = inject<PcTabsShape | undefined>('$pcTabs') as PcTabsShape
const $pcTabList = inject<PcTabListShape | undefined>('$pcTabList') as PcTabListShape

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

function onKeydown(event: KeyboardEvent) {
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

function onArrowRightKey(event: KeyboardEvent) {
  const nextTab = findNextTab(event.currentTarget as Element)

  nextTab
    ? changeFocusedTab(event, nextTab)
    : onHomeKey(event)
  event.preventDefault()
}

function onArrowLeftKey(event: KeyboardEvent) {
  const prevTab = findPrevTab(event.currentTarget as Element)

  prevTab
    ? changeFocusedTab(event, prevTab)
    : onEndKey(event)
  event.preventDefault()
}

function onHomeKey(event: KeyboardEvent) {
  const firstTab = findFirstTab()

  changeFocusedTab(event, firstTab)
  event.preventDefault()
}

function onEndKey(event: KeyboardEvent) {
  const lastTab = findLastTab()

  changeFocusedTab(event, lastTab)
  event.preventDefault()
}

function onPageDownKey(event: KeyboardEvent) {
  scrollInView(findLastTab())
  event.preventDefault()
}

function onPageUpKey(event: KeyboardEvent) {
  scrollInView(findFirstTab())
  event.preventDefault()
}

function onEnterKey(_event: KeyboardEvent) {
  changeActiveValue()
}

function findNextTab(tabElement: Element | null, selfCheck = false): Element | null {
  const element = selfCheck ? tabElement : tabElement!.nextElementSibling

  return element
    ? (getAttribute(element, 'data-p-disabled') || getAttribute(element, 'data-pc-section') === 'activebar'
        ? findNextTab(element)
        : findSingle(element, '[data-pc-name="tab"]'))
    : null
}

function findPrevTab(tabElement: Element | null, selfCheck = false): Element | null {
  const element = selfCheck ? tabElement : tabElement!.previousElementSibling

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

function changeFocusedTab(event: KeyboardEvent, element: Element | null) {
  focus(element as HTMLElement)
  scrollInView(element)
}

function scrollInView(element: Element | null) {
  element?.scrollIntoView?.({ block: 'nearest' })
}
</script>

<template>
  <component :is="as" v-if="!asChild" v-ripple :class="base.cx('root')" :data-p="dataP" v-bind="attrs" @click="onClick">
    <slot />
  </component>
  <slot v-else :dataP="dataP" :class="base.cx('root')" :active="active" :a11yAttrs="a11yAttrs" :onClick="onClick" />
</template>
