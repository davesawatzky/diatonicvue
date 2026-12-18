<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import AccordionContentStyle from 'diatonicvue/accordioncontent/style'
import { computed, inject, mergeProps, provide } from 'vue'

defineOptions({
  name: 'AccordionContent',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseAccordionContent.vue props (verbatim — <script setup> has no props inheritance)
  as: {
    type: [String, Object],
    default: 'DIV',
  },
  asChild: {
    type: Boolean,
    default: false,
  },
})

const base = useBaseComponent(props, { style: AccordionContentStyle })

// Provide $pcAccordionContent and $parentInstance (mirroring BaseAccordionContent's provide topology)
provide('$pcAccordionContent', base.hostInstance)
provide('$parentInstance', base.hostInstance)

interface PcAccordionShape {
  $id?: string | number
  lazy?: boolean
}

interface PcAccordionPanelShape {
  value?: string | number
  active: boolean | undefined
}

// No inject defaults — mirrors the Options API `inject: ['$pcAccordion', '$pcAccordionPanel']`
// `as` assertions: Accordion/AccordionPanel are the sole providers (the content
// is only rendered inside them) — absent-ancestor use throws on the first
// member read identically on both sides.
const $pcAccordion = inject<PcAccordionShape | undefined>('$pcAccordion') as PcAccordionShape
const $pcAccordionPanel = inject<PcAccordionPanelShape | undefined>('$pcAccordionPanel') as PcAccordionPanelShape

// Dependency-first order (computeds may not reference later computeds)
const id = computed(() => `${$pcAccordion.$id}_accordioncontent_${$pcAccordionPanel.value}`)
const ariaLabelledby = computed(() => `${$pcAccordion.$id}_accordionheader_${$pcAccordionPanel.value}`)
const a11yAttrs = computed(() => {
  return {
    'id': id.value,
    'role': 'region',
    'aria-labelledby': ariaLabelledby.value,
    'data-pc-name': 'accordioncontent',
    'data-p-active': $pcAccordionPanel.active,
  }
})
const ptParams = computed(() => {
  return {
    context: {
      active: $pcAccordionPanel.active,
    },
  }
})
const attrs = computed(() => mergeProps(a11yAttrs.value, base.ptmi('root', ptParams.value)))
</script>

<template>
  <template v-if="!asChild">
    <transition name="p-collapsible" v-bind="base.ptm('transition', ptParams)">
      <component :is="as" v-if="$pcAccordion.lazy ? $pcAccordionPanel.active : true" v-show="$pcAccordion.lazy ? true : $pcAccordionPanel.active" :class="base.cx('root')" v-bind="attrs">
        <div :class="base.cx('contentWrapper')" v-bind="base.ptm('contentWrapper', ptParams)">
          <div :class="base.cx('content')" v-bind="base.ptm('content', ptParams)">
            <slot />
          </div>
        </div>
      </component>
    </transition>
  </template>
  <slot v-else :class="base.cx('root')" :active="$pcAccordionPanel.active" :a11yAttrs="a11yAttrs" />
</template>
