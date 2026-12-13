<script setup lang="ts">
import { cn } from '@primeuix/utils'
import { findSingle, focus, getAttribute } from '@primeuix/utils/dom'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import ChevronDownIcon from '@primevue/icons/chevrondown'
import ChevronUpIcon from '@primevue/icons/chevronup'
import AccordionHeaderStyle from 'primevue/accordionheader/style'
import vRipple from 'primevue/ripple'
import { computed, inject, mergeProps, provide } from 'vue'

defineOptions({
  name: 'AccordionHeader',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseAccordionHeader.vue props (verbatim — <script setup> has no props inheritance)
  as: {
    type: [String, Object],
    default: 'BUTTON',
  },
  asChild: {
    type: Boolean,
    default: false,
  },
})

const base = useBaseComponent(props, { style: AccordionHeaderStyle })

// Provide $pcAccordionHeader and $parentInstance (mirroring BaseAccordionHeader's provide topology)
provide('$pcAccordionHeader', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// No inject defaults — mirrors the Options API `inject: ['$pcAccordion', '$pcAccordionPanel']`
const $pcAccordion = inject<any>('$pcAccordion')
const $pcAccordionPanel = inject<any>('$pcAccordionPanel')

// Dependency-first order (computeds may not reference later computeds)
const id = computed(() => `${$pcAccordion.$id}_accordionheader_${$pcAccordionPanel.value}`)
const ariaControls = computed(() => `${$pcAccordion.$id}_accordioncontent_${$pcAccordionPanel.value}`)
const asAttrs = computed(() => {
  return props.as === 'BUTTON'
    ? { type: 'button', disabled: $pcAccordionPanel.disabled }
    : undefined
})
const a11yAttrs = computed(() => {
  return {
    'id': id.value,
    'tabindex': $pcAccordion.tabindex,
    'aria-expanded': $pcAccordionPanel.active,
    'aria-controls': ariaControls.value,
    'data-pc-name': 'accordionheader',
    'data-p-disabled': $pcAccordionPanel.disabled,
    'data-p-active': $pcAccordionPanel.active,
    'onFocus': onFocus,
    'onKeydown': onKeydown,
  }
})
const ptParams = computed(() => {
  return {
    context: {
      active: $pcAccordionPanel.active,
    },
  }
})
const dataP = computed(() => {
  return cn({
    active: $pcAccordionPanel.active,
  })
})
const attrs = computed(() => mergeProps(asAttrs.value ?? {}, a11yAttrs.value, base.ptmi('root', ptParams.value)))

function onFocus() {
  $pcAccordion.selectOnFocus && changeActiveValue()
}

function onClick() {
  !$pcAccordion.selectOnFocus && changeActiveValue()
}

function onKeydown(event: any) {
  switch (event.code) {
    case 'ArrowDown':
      onArrowDownKey(event)
      break

    case 'ArrowUp':
      onArrowUpKey(event)
      break

    case 'Home':
      onHomeKey(event)
      break

    case 'End':
      onEndKey(event)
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

function onArrowDownKey(event: any) {
  const nextPanel = findNextPanel(findPanel(event.currentTarget))

  nextPanel
    ? changeFocusedPanel(event, nextPanel)
    : onHomeKey(event)
  event.preventDefault()
}

function onArrowUpKey(event: any) {
  const prevPanel = findPrevPanel(findPanel(event.currentTarget))

  prevPanel
    ? changeFocusedPanel(event, prevPanel)
    : onEndKey(event)
  event.preventDefault()
}

function onHomeKey(event: any) {
  const firstPanel = findFirstPanel()

  changeFocusedPanel(event, firstPanel)
  event.preventDefault()
}

function onEndKey(event: any) {
  const lastPanel = findLastPanel()

  changeFocusedPanel(event, lastPanel)
  event.preventDefault()
}

function onEnterKey(event: any) {
  changeActiveValue()
  event.preventDefault()
}

function findPanel(headerElement: any) {
  return headerElement?.closest('[data-pc-name="accordionpanel"]')
}

function findHeader(panelElement: any) {
  return findSingle(panelElement, '[data-pc-name="accordionheader"]')
}

function findNextPanel(panelElement: any, selfCheck = false): any {
  const element = selfCheck ? panelElement : panelElement.nextElementSibling

  return element
    ? (getAttribute(element, 'data-p-disabled')
        ? findNextPanel(element)
        : findHeader(element))
    : null
}

function findPrevPanel(panelElement: any, selfCheck = false): any {
  const element = selfCheck ? panelElement : panelElement.previousElementSibling

  return element
    ? (getAttribute(element, 'data-p-disabled')
        ? findPrevPanel(element)
        : findHeader(element))
    : null
}

function findFirstPanel() {
  return findNextPanel($pcAccordion.$el.firstElementChild, true)
}

function findLastPanel() {
  return findPrevPanel($pcAccordion.$el.lastElementChild, true)
}

function changeActiveValue() {
  $pcAccordion.updateValue($pcAccordionPanel.value)
}

function changeFocusedPanel(event: any, element: any) {
  focus(findHeader(element) as HTMLElement)
}
</script>

<template>
  <component :is="as" v-if="!asChild" v-ripple :data-p="dataP" :class="base.cx('root')" v-bind="attrs" @click="onClick">
    <slot :active="$pcAccordionPanel.active" />
    <slot name="toggleicon" :active="$pcAccordionPanel.active" :class="base.cx('toggleicon')">
      <component
        :is="$pcAccordion.$slots.collapseicon ? $pcAccordion.$slots.collapseicon : $pcAccordion.collapseIcon ? 'span' : ChevronUpIcon"
        v-if="$pcAccordionPanel.active"
        :class="[$pcAccordion.collapseIcon, base.cx('toggleicon')]"
        aria-hidden="true"
        v-bind="base.ptm('toggleicon', ptParams)"
      />
      <component
        :is="$pcAccordion.$slots.expandicon ? $pcAccordion.$slots.expandicon : $pcAccordion.expandIcon ? 'span' : ChevronDownIcon"
        v-else
        :class="[$pcAccordion.expandIcon, base.cx('toggleicon')]"
        aria-hidden="true"
        v-bind="base.ptm('toggleicon', ptParams)"
      />
    </slot>
  </component>
  <slot v-else :class="base.cx('root')" :active="$pcAccordionPanel.active" :a11y-attrs="a11yAttrs" :on-click="onClick" />
</template>
