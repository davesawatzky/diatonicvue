<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { getVNodeProp } from '@diatonicvue/core/utils'
import { getNextElementSibling, getOuterWidth, getPreviousElementSibling } from 'diatonicuix/utils/dom'
import { computed, mergeProps, onMounted, onUpdated, reactive } from 'vue'

defineOptions({
  name: 'FooterCell',
  // The original declares `hostName: 'TreeTable'` — FooterCell has no own
  // style, so the host walk resolves TreeTable's facade (and TreeTableStyle)
  // through the `$parentInstance` chain (ToastMessage/TreeNode precedent).
  hostName: 'TreeTable',
})

// Props verbatim from the original FooterCell (<script setup> has no props
// inheritance; `baseComponentProps` covers pt/ptOptions/unstyled/dt).
const props = defineProps({
  ...baseComponentProps,
  column: {
    type: Object,
    default: null,
  },
  index: {
    type: Number,
    default: null,
  },
})

// Mirrors the original's data() { styleObject } — the $data surface PT
// callbacks read (`parent.state`). Declared before useBaseComponent so the
// facade's `$data` picks it up.
const styleObject = reactive<Record<string, string>>({})
const state = reactive({ styleObject })

const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { state, exposed })

const containerClass = computed(() => {
  return [
    columnProp('footerClass'),
    columnProp('class'),
    base.cx('footerCell'),
  ]
})

const containerStyle = computed(() => {
  const bodyStyle = columnProp('footerStyle')
  const columnStyle = columnProp('style')

  return columnProp('frozen')
    ? [columnStyle, bodyStyle, styleObject]
    : [columnStyle, bodyStyle]
})

function columnProp(prop: string) {
  return getVNodeProp(props.column, prop)
}

function getColumnPT(key: string) {
  const columnMetaData = {
    props: props.column.props,
    parent: {
      instance: base.hostInstance,
      props,
      state: base.hostInstance.$data,
    },
    context: {
      index: props.index,
      frozen: columnProp('frozen'),
      size: base.hostInstance.$parentInstance?.size,
    },
  }

  return mergeProps(base.ptm(`column.${key}`, { column: columnMetaData }), base.ptm(`column.${key}`, columnMetaData), base.ptmo(getColumnProp(), key, columnMetaData))
}

function getColumnProp() {
  return props.column.props && props.column.props.pt
    ? props.column.props.pt
    : undefined
}

function updateStickyPosition() {
  if (columnProp('frozen')) {
    const align = columnProp('alignFrozen')

    if (align === 'right') {
      let pos = 0
      const next = getNextElementSibling(base.hostInstance.$el, '[data-p-frozen-column="true"]') as HTMLElement

      if (next) {
        pos = getOuterWidth(next) + parseFloat(next.style.insetInlineEnd || '0')
      }

      styleObject.insetInlineEnd = `${pos}px`
    }
    else {
      let pos = 0
      const prev = getPreviousElementSibling(base.hostInstance.$el, '[data-p-frozen-column="true"]') as HTMLElement

      if (prev) {
        pos = getOuterWidth(prev) + parseFloat(prev.style.insetInlineStart || '0')
      }

      styleObject.insetInlineStart = `${pos}px`
    }
  }
}

onMounted(() => {
  if (columnProp('frozen')) {
    updateStickyPosition()
  }
})

onUpdated(() => {
  if (columnProp('frozen')) {
    updateStickyPosition()
  }
})

// The full original public surface (data + computed + methods) on the facade
// channel.
Object.assign(exposed, {
  styleObject,
  containerClass,
  containerStyle,
  columnProp,
  getColumnPT,
  getColumnProp,
  updateStickyPosition,
})
</script>

<template>
  <td :style="containerStyle" :class="containerClass" role="cell" v-bind="{ ...getColumnPT('root'), ...getColumnPT('footerCell') }" :data-p-frozen-column="columnProp('frozen')">
    <component :is="column.children.footer" v-if="column.children && column.children.footer" :column="column" />
    <span v-if="columnProp('footer')" :class="base.cx('columnFooter')" v-bind="getColumnPT('columnFooter')">{{ columnProp('footer') }}</span>
  </td>
</template>
