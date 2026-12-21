<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import ChevronUpIcon from '@diatonicvue/icons/chevronup'
import { cn } from 'diatonicuix/utils'
import { findSingle, focus, getAttribute } from 'diatonicuix/utils/dom'
import AccordionHeaderStyle from 'diatonicvue/accordionheader/style'
import vRipple from 'diatonicvue/ripple'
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
// boundary casts per the required-direct-read house pattern (AccordionPanel:53).
// PcAccordionShape reads: $el/$id/$slots ride the Accordion facade;
// tabindex/selectOnFocus/collapseIcon/expandIcon are its props; updateValue
// is its exposed member. PcAccordionPanelShape mirrors the AccordionContent
// 1.6b shape plus the header-only `disabled` read.
interface PcAccordionShape {
  $el: Element
  $id?: string | number
  $slots: Record<string, unknown>
  tabindex?: number
  selectOnFocus?: boolean
  collapseIcon?: string
  expandIcon?: string
  updateValue: (value: string | number | undefined) => void
}

interface PcAccordionPanelShape {
  value?: string | number
  disabled?: boolean
  active: boolean | undefined
}

const $pcAccordion = inject<PcAccordionShape | undefined>('$pcAccordion') as PcAccordionShape
const $pcAccordionPanel = inject<PcAccordionPanelShape | undefined>('$pcAccordionPanel') as PcAccordionPanelShape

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

function onKeydown(event: KeyboardEvent) {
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

function onArrowDownKey(event: KeyboardEvent) {
  const nextPanel = findNextPanel(findPanel(event.currentTarget as Element))

  nextPanel
    ? changeFocusedPanel(event, nextPanel)
    : onHomeKey(event)
  event.preventDefault()
}

function onArrowUpKey(event: KeyboardEvent) {
  const prevPanel = findPrevPanel(findPanel(event.currentTarget as Element))

  prevPanel
    ? changeFocusedPanel(event, prevPanel)
    : onEndKey(event)
  event.preventDefault()
}

function onHomeKey(event: KeyboardEvent) {
  const firstPanel = findFirstPanel()

  changeFocusedPanel(event, firstPanel)
  event.preventDefault()
}

function onEndKey(event: KeyboardEvent) {
  const lastPanel = findLastPanel()

  changeFocusedPanel(event, lastPanel)
  event.preventDefault()
}

function onEnterKey(event: KeyboardEvent) {
  changeActiveValue()
  event.preventDefault()
}

function findPanel(headerElement: Element | null) {
  return headerElement?.closest('[data-pc-name="accordionpanel"]')
}

function findHeader(panelElement: Element | null) {
  return findSingle(panelElement!, '[data-pc-name="accordionheader"]')
}

function findNextPanel(panelElement: Element | null | undefined, selfCheck = false): Element | null {
  const element = selfCheck ? panelElement : panelElement!.nextElementSibling

  return element
    ? (getAttribute(element, 'data-p-disabled')
        ? findNextPanel(element)
        : findHeader(element))
    : null
}

function findPrevPanel(panelElement: Element | null | undefined, selfCheck = false): Element | null {
  const element = selfCheck ? panelElement : panelElement!.previousElementSibling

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

function changeFocusedPanel(event: KeyboardEvent, element: Element | null) {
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
  <slot v-else :class="base.cx('root')" :active="$pcAccordionPanel.active" :a11yAttrs="a11yAttrs" :onClick="onClick" />
</template>
