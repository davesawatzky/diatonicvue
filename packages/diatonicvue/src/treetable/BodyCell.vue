<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { getVNodeProp } from '@diatonicvue/core/utils'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import ChevronRightIcon from '@diatonicvue/icons/chevronright'
import SpinnerIcon from '@diatonicvue/icons/spinner'
import { getNextElementSibling, getOuterWidth, getPreviousElementSibling } from 'diatonicuix/utils/dom'
// NB: the original's local `resolveFieldData` method shadows the imported util
// of the same name — the import is aliased `resolveFieldDataUtil`; the local
// keeps the original's name for facade fidelity (template calls `resolveFieldData()`).
import { resolveFieldData as resolveFieldDataUtil } from 'diatonicuix/utils/object'
import Checkbox from 'diatonicvue/checkbox'
import vRipple from 'diatonicvue/ripple'
import { computed, getCurrentInstance, mergeProps, onMounted, onUpdated, reactive } from 'vue'

defineOptions({
  name: 'BodyCell',
  // The original declares `hostName: 'TreeTable'` — BodyCell has no own
  // style, so the host walk resolves TreeTable's facade (and TreeTableStyle)
  // through the `$parentInstance` chain (ToastMessage/TreeNode precedent).
  hostName: 'TreeTable',
})

// Props verbatim from the original BodyCell (<script setup> has no props
// inheritance; `baseComponentProps` covers pt/ptOptions/unstyled/dt).
const props = defineProps({
  ...baseComponentProps,
  node: {
    type: Object,
    default: null,
  },
  column: {
    type: Object,
    default: null,
  },
  level: {
    type: Number,
    default: 0,
  },
  indentation: {
    type: Number,
    default: 1,
  },
  leaf: {
    type: Boolean,
    default: false,
  },
  expanded: {
    type: Boolean,
    default: false,
  },
  selectionMode: {
    type: String,
    default: null,
  },
  checked: {
    type: Boolean,
    default: false,
  },
  partialChecked: {
    type: Boolean,
    default: false,
  },
  templates: {
    type: Object,
    default: null,
  },
  index: {
    type: Number,
    default: null,
  },
  loadingMode: {
    type: String,
    default: 'mask',
  },
})

const emit = defineEmits(['node-toggle', 'checkbox-toggle'])

// Mirrors the original's data() { styleObject } — the $data surface PT
// callbacks read (`parent.state`). Declared before useBaseComponent so the
// facade's `$data` picks it up.
const styleObject = reactive<Record<string, string>>({})
const state = reactive({ styleObject })

const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { state, exposed })

const containerClass = computed(() => {
  return [
    columnProp('bodyClass'),
    columnProp('class'),
    base.cx('bodyCell'),
  ]
})

const containerStyle = computed(() => {
  const bodyStyle = columnProp('bodyStyle')
  const columnStyle = columnProp('style')

  return columnProp('frozen')
    ? [columnStyle, bodyStyle, styleObject]
    : [columnStyle, bodyStyle]
})

const togglerStyle = computed(() => {
  return {
    marginLeft: `${props.level * props.indentation}rem`,
    visibility: (props.leaf ? 'hidden' : 'visible') as 'hidden' | 'visible',
  }
})

const checkboxSelectionMode = computed(() => {
  return props.selectionMode === 'checkbox'
})

function toggle() {
  emit('node-toggle', props.node)
}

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
      selectable: base.hostInstance.$parentInstance.rowHover || base.hostInstance.$parentInstance.rowSelectionMode,
      // NB: the original reads the parent (TreeTableRow) instance's `selected`
      // computed — the script-setup parent's proxy hides setup bindings, so
      // the facade's exposed channel is the faithful equivalent.
      selected: getCurrentInstance()!.parent?.exposed?.selected,
      frozen: columnProp('frozen'),
      scrollable: base.hostInstance.$parentInstance.scrollable,
      showGridlines: base.hostInstance.$parentInstance.showGridlines,
      size: base.hostInstance.$parentInstance?.size,
      node: props.node,
    },
  }

  return mergeProps(base.ptm(`column.${key}`, { column: columnMetaData }), base.ptm(`column.${key}`, columnMetaData), base.ptmo(getColumnProp(), key, columnMetaData))
}

function getColumnProp() {
  return props.column.props && props.column.props.pt
    ? props.column.props.pt
    : undefined // @todo
}

function getColumnCheckboxPT(key: string) {
  const columnMetaData = {
    props: props.column.props,
    parent: {
      instance: base.hostInstance,
      props,
      state: base.hostInstance.$data,
    },
    context: {
      checked: props.checked,
      partialChecked: props.partialChecked,
      node: props.node,
    },
  }

  return mergeProps(base.ptm(`column.${key}`, { column: columnMetaData }), base.ptm(`column.${key}`, columnMetaData), base.ptmo(getColumnProp(), key, columnMetaData))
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

function resolveFieldData(rowData: unknown, field: unknown) {
  return resolveFieldDataUtil(rowData, field)
}

function toggleCheckbox() {
  emit('checkbox-toggle')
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
// channel. NB: the original's dead CheckIcon/MinusIcon component registrations
// (unused in the template) are dropped — script setup has no components map.
Object.assign(exposed, {
  styleObject,
  containerClass,
  containerStyle,
  togglerStyle,
  checkboxSelectionMode,
  toggle,
  columnProp,
  getColumnPT,
  getColumnProp,
  getColumnCheckboxPT,
  updateStickyPosition,
  resolveFieldData,
  toggleCheckbox,
})
</script>

<template>
  <td :style="containerStyle" :class="containerClass" role="cell" v-bind="{ ...getColumnPT('root'), ...getColumnPT('bodyCell') }" :data-p-frozen-column="columnProp('frozen')">
    <div :class="base.cx('bodyCellContent')" v-bind="getColumnPT('bodyCellContent')">
      <button v-if="columnProp('expander')" v-ripple type="button" :class="base.cx('nodeToggleButton')" :style="togglerStyle" tabindex="-1" v-bind="getColumnPT('nodeToggleButton')" data-pc-group-section="rowactionbutton" @click="toggle">
        <template v-if="node.loading && loadingMode === 'icon'">
          <component :is="templates.nodetoggleicon" v-if="templates.nodetoggleicon" />
          <!-- TODO: Deprecated since v4.0 -->
          <component :is="templates.nodetogglericon" v-if="templates.nodetogglericon" />
          <SpinnerIcon v-else spin v-bind="base.ptm('nodetoggleicon')" />
        </template>
        <template v-else>
          <component :is="column.children.rowtoggleicon" v-if="column.children && column.children.rowtoggleicon" :node="node" :expanded="expanded" :class="base.cx('nodeToggleIcon')" />
          <component :is="templates.nodetoggleicon" v-else-if="templates.nodetoggleicon" :node="node" :expanded="expanded" :class="base.cx('nodeToggleIcon')" />
          <!-- TODO: Deprecated since v4.0 -->
          <component :is="column.children.rowtogglericon" v-else-if="column.children && column.children.rowtogglericon" :node="node" :expanded="expanded" :class="base.cx('nodeToggleIcon')" />
          <component :is="node.expandedIcon ? 'span' : ChevronDownIcon" v-else-if="expanded" :class="base.cx('nodeToggleIcon')" v-bind="getColumnPT('nodeToggleIcon')" />
          <component :is="node.collapsedIcon ? 'span' : ChevronRightIcon" v-else :class="base.cx('nodeToggleIcon')" v-bind="getColumnPT('nodeToggleIcon')" />
        </template>
      </button>
      <Checkbox
        v-if="checkboxSelectionMode && columnProp('expander')"
        :model-value="checked"
        :binary="true"
        :class="base.cx('pcNodeCheckbox')"
        :disabled="node.selectable === false"
        :tabindex="-1"
        :indeterminate="partialChecked"
        :unstyled="unstyled"
        :pt="getColumnCheckboxPT('pcNodeCheckbox')"
        :data-p-partialchecked="partialChecked"
        @change="toggleCheckbox"
      >
        <template #icon="slotProps">
          <component :is="templates.checkboxicon" v-if="templates.checkboxicon" :checked="slotProps.checked" :partialChecked="partialChecked" :class="slotProps.class" />
        </template>
      </Checkbox>
      <component :is="column.children.body" v-if="column.children && column.children.body" :node="node" :column="column" />
      <template v-else>
        {{ resolveFieldData(node.data, columnProp('field')) }}
      </template>
    </div>
  </td>
</template>
