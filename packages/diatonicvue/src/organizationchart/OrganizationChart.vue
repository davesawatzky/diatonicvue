<script setup lang="ts">
import type { OrganizationChartCollapsedKeys, OrganizationChartNode as OrganizationChartNodeType } from './OrganizationChart'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import OrganizationChartStyle from 'diatonicvue/organizationchart/style'
import { provide, ref, watch } from 'vue'
import OrganizationChartNode from './OrganizationChartNode.vue'

defineOptions({
  name: 'OrganizationChart',
  inheritAttrs: false,
})

// Props verbatim from BaseOrganizationChart.vue (<script setup> has no props
// inheritance; `type: null` shorthands are untyped-prop mirrors).
const props = defineProps({
  ...baseComponentProps,
  value: {
    type: null,
    default: null,
  },
  selectionKeys: {
    type: null,
    default: null,
  },
  selectionMode: {
    type: String,
    default: null,
  },
  collapsible: {
    type: Boolean,
    default: false,
  },
  collapsedKeys: {
    type: null,
    default: null,
  },
})

const emit = defineEmits([
  'node-unselect',
  'node-select',
  'update:selectionKeys',
  'node-expand',
  'node-collapse',
  'update:collapsedKeys',
])

// Mirrors the original's `data()`.
const d_collapsedKeys = ref<OrganizationChartCollapsedKeys>(props.collapsedKeys || {})

watch(() => props.collapsedKeys, (newValue) => {
  d_collapsedKeys.value = newValue
})

function onNodeClick(node: OrganizationChartNodeType) {
  const key = node.key

  if (props.selectionMode) {
    let _selectionKeys = props.selectionKeys
      ? { ...props.selectionKeys }
      : {}

    if (_selectionKeys[key]) {
      delete _selectionKeys[key]
      emit('node-unselect', node)
    }
    else {
      if (props.selectionMode === 'single') {
        _selectionKeys = {}
      }

      _selectionKeys[key] = true
      emit('node-select', node)
    }

    emit('update:selectionKeys', _selectionKeys)
  }
}

function onNodeToggle(node: OrganizationChartNodeType) {
  const key = node.key

  if (d_collapsedKeys.value[key]) {
    delete d_collapsedKeys.value[key]
    emit('node-expand', node)
  }
  else {
    d_collapsedKeys.value[key] = true
    emit('node-collapse', node)
  }

  d_collapsedKeys.value = { ...d_collapsedKeys.value }
  emit('update:collapsedKeys', d_collapsedKeys.value)
}

const base = useBaseComponent(props, {
  style: OrganizationChartStyle,
})

// Provide $pcOrganizationChart and $parentInstance (mirroring
// BaseOrganizationChart's provide topology)
provide('$pcOrganizationChart', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <OrganizationChartNode
      :node="value"
      :templates="$slots"
      :collapsed-keys="d_collapsedKeys"
      :collapsible="collapsible"
      :selection-mode="selectionMode"
      :selection-keys="selectionKeys"
      :pt="pt"
      :unstyled="unstyled"
      @node-toggle="onNodeToggle"
      @node-click="onNodeClick"
    />
  </div>
</template>
