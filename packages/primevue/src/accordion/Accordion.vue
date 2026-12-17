<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import ChevronUpIcon from '@primevue/icons/chevronup'
import AccordionStyle from 'primevue/accordion/style'
import AccordionContent from 'primevue/accordioncontent'
import AccordionHeader from 'primevue/accordionheader'
import AccordionPanel from 'primevue/accordionpanel'
import { computed, mergeProps, provide, reactive, ref, useSlots, watch } from 'vue'

defineOptions({
  name: 'Accordion',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseAccordion.vue props (verbatim — <script setup> has no props inheritance)
  value: {
    type: [String, Number, Array],
    default: undefined,
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  lazy: {
    type: Boolean,
    default: false,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
  selectOnFocus: {
    type: Boolean,
    default: false,
  },
  expandIcon: {
    type: String,
    default: undefined,
  },
  collapseIcon: {
    type: String,
    default: undefined,
  },
  // @deprecated since v4.
  activeIndex: {
    type: [Number, Array],
    default: null,
  },
})

const emit = defineEmits([
  'update:value',
  'update:activeIndex',
  'tab-open',
  'tab-close',
  'tab-click',
])

// Mirrors the original's `data()` state — the local copy of the `value` prop.
const d_value = ref<any>(props.value)
// The original's $params.state / facade $data surface was the reactive data()
// object { d_value }; `state:` reproduces it for PT callbacks.
const state = reactive({ d_value })

// AccordionStyle is a pure class map; the exposed members are the injection
// consumers (AccordionPanel reads isItemActive, AccordionHeader reads
// updateValue through $pcAccordion). Filled AFTER the composable call.
const styleExposed: Record<string, unknown> = {}

const base = useBaseComponent(props, {
  style: AccordionStyle,
  state,
  exposed: styleExposed,
})

// Provide $pcAccordion and $parentInstance (mirroring BaseAccordion's provide topology)
provide('$pcAccordion', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const slots = useSlots()

const tabs = computed(() => {
  return slots.default!().reduce((tabs: any[], child: any) => {
    if (isAccordionTab(child)) {
      tabs.push(child)
    }
    else if (child.children && child.children instanceof Array) {
      child.children.forEach((nestedChild: any) => {
        if (isAccordionTab(nestedChild)) {
          tabs.push(nestedChild)
        }
      })
    }

    return tabs
  }, [])
})
const hasAccordionTab = computed(() => tabs.value.length)

watch(() => props.value, (newValue) => {
  d_value.value = newValue
})

watch(() => props.activeIndex, (newValue) => {
  if (hasAccordionTab.value) {
    d_value.value = props.multiple
      ? (newValue as unknown[])?.map(String)
      : newValue?.toString()
  }
}, { immediate: true })

Object.assign(styleExposed, {
  isItemActive,
  updateValue,
})

// @deprecated since v4. Use new structure instead.
function isAccordionTab(child: any) {
  return child.type.name === 'AccordionTab'
}

function isItemActive(value: any) {
  return props.multiple
    ? d_value.value?.includes(value)
    : d_value.value === value
}

function updateValue(newValue: any) {
  const active = isItemActive(newValue)

  if (props.multiple) {
    if (active) {
      d_value.value = d_value.value.filter((v: any) => v !== newValue)
    }
    else {
      if (d_value.value)
        d_value.value.push(newValue)
      else d_value.value = [newValue]
    }
  }
  else {
    d_value.value = active ? null : newValue
  }

  emit('update:value', d_value.value)

  // @deprecated since v4.
  emit('update:activeIndex', props.multiple
    ? d_value.value?.map(Number)
    : Number(d_value.value))
  emit(active ? 'tab-close' : 'tab-open', {
    originalEvent: undefined,
    index: Number(newValue),
  })
}

function getTabProp(tab: any, name: string) {
  return tab.props ? tab.props[name] : undefined
}

function getKey(tab: any, index: number) {
  return getTabProp(tab, 'header') || index
}

function getHeaderPT(tab: any, index: number) {
  return {
    root: mergeProps({
      onClick: (event: any) => onTabClick(event, index),
    }, getTabProp(tab, 'headerProps'), getTabPT(tab, 'header', index)),
    toggleicon: mergeProps(getTabProp(tab, 'headeractionprops'), getTabPT(tab, 'headeraction', index)),
  }
}

function getContentPT(tab: any, index: number) {
  return {
    root: mergeProps(getTabProp(tab, 'contentProps'), getTabPT(tab, 'toggleablecontent', index)),
    transition: getTabPT(tab, 'transition', index),
    content: getTabPT(tab, 'content', index),
  }
}

function getTabPT(tab: any, key: string, index: number) {
  const count = tabs.value.length
  const tabMetaData = {
    props: tab.props || {},
    parent: {
      instance: base.hostInstance,
      props,
      state,
    },
    context: {
      index,
      count,
      first: index === 0,
      last: index === count - 1,
      active: isItemActive(`${index}`),
    },
  }

  return mergeProps(base.ptm(`accordiontab.${key}`, tabMetaData), base.ptmo(getTabProp(tab, 'pt'), key, tabMetaData))
}

function onTabClick(event: any, index: number) {
  emit('tab-click', { originalEvent: event, index })
}
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <template v-if="hasAccordionTab">
      <AccordionPanel v-for="(tab, i) of tabs" :key="getKey(tab, i)" :value="`${i}`" :pt="{ root: getTabPT(tab, 'root', i) }" :disabled="getTabProp(tab, 'disabled')">
        <AccordionHeader :class="getTabProp(tab, 'headerClass')" :pt="getHeaderPT(tab, i)">
          <component :is="tab.children.headericon" v-if="tab.children && tab.children.headericon" :isTabActive="isItemActive(`${i}`)" :active="isItemActive(`${i}`)" :index="i" />
          <span v-if="tab.props && tab.props.header" v-bind="getTabPT(tab, 'headertitle', i)">{{ tab.props.header }}</span>
          <template #toggleicon="slotProps">
            <!-- NB: 'ChevronDownIcon' is NOT registered in the original's components
                 (only ChevronUpIcon/ChevronRightIcon are) — it stays an unresolved
                 string exactly as the baseline renders it. -->
            <component
              :is="$slots.collapseicon ? $slots.collapseicon : collapseIcon ? 'span' : 'ChevronDownIcon'"
              v-if="slotProps.active"
              :class="[collapseIcon, slotProps.class]"
              aria-hidden="true"
              v-bind="getTabPT(tab, 'headericon', i)"
            />
            <component :is="$slots.expandicon ? $slots.expandicon : expandIcon ? 'span' : ChevronUpIcon" v-else :class="[expandIcon, slotProps.class]" aria-hidden="true" v-bind="getTabPT(tab, 'headericon', i)" />
          </template>
          <component :is="tab.children.header" v-if="tab.children && tab.children.header" />
        </AccordionHeader>
        <AccordionContent :pt="getContentPT(tab, i)">
          <component :is="tab" />
        </AccordionContent>
      </AccordionPanel>
    </template>

    <slot v-else />
  </div>
</template>
