<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { equals } from 'diatonicuix/utils/object'
import TabPanelStyle from 'diatonicvue/tabpanel/style'
import { computed, inject, mergeProps, provide } from 'vue'

defineOptions({
  name: 'TabPanel',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseTabPanel.vue props (verbatim — <script setup> has no props inheritance)
  // in Tabs
  value: {
    type: [String, Number],
    default: undefined,
  },
  as: {
    type: [String, Object],
    default: 'DIV',
  },
  asChild: {
    type: Boolean,
    default: false,
  },
  // in TabView
  header: null,
  headerStyle: null,
  headerClass: null,
  headerProps: null,
  headerActionProps: null,
  contentStyle: null,
  contentClass: null,
  contentProps: null,
  disabled: Boolean,
})

interface PcTabsShape {
  d_value?: unknown
  $id?: string | number
  tabindex?: number
  lazy?: boolean
}

// The Tabs host ($pcTabs) — required inject, exactly like the original's
// `inject: ['$pcTabs']`. NB: inside <TabView> the key is provided as
// `undefined` (backwards compatibility) — the template's `!$pcTabs` branch
// renders the plain slot there.
const $pcTabs = inject<PcTabsShape | undefined>('$pcTabs')

// TabPanelStyle's root callback reads instance.active through the facade;
// the exposed object is filled after the composable call.
const styleExposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { style: TabPanelStyle, exposed: styleExposed })

// Provide $pcTabPanel and $parentInstance (mirroring BaseTabPanel's provide topology)
provide('$pcTabPanel', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const active = computed(() => {
  return equals($pcTabs?.d_value, props.value)
})
const id = computed(() => {
  return `${$pcTabs?.$id}_tabpanel_${props.value}`
})
const ariaLabelledby = computed(() => {
  return `${$pcTabs?.$id}_tab_${props.value}`
})
const a11yAttrs = computed(() => {
  return {
    'id': id.value,
    'tabindex': $pcTabs?.tabindex,
    'role': 'tabpanel',
    'aria-labelledby': ariaLabelledby.value,
    'data-pc-name': 'tabpanel',
    'data-p-active': active.value,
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
  return mergeProps(a11yAttrs.value, base.ptmi('root', ptParams.value))
})

Object.assign(styleExposed, { active })
</script>

<template>
  <slot v-if="!$pcTabs" />
  <template v-else>
    <template v-if="!asChild">
      <component :is="as" v-if="$pcTabs?.lazy ? active : true" v-show="$pcTabs?.lazy ? true : active" :class="base.cx('root')" v-bind="attrs">
        <slot />
      </component>
    </template>

    <slot v-else :class="base.cx('root')" :active="active" :a11yAttrs="a11yAttrs" />
  </template>
</template>
