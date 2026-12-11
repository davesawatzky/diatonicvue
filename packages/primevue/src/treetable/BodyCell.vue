<script>
import { getNextElementSibling, getOuterWidth, getPreviousElementSibling } from '@primeuix/utils/dom'
import { resolveFieldData } from '@primeuix/utils/object'
import BaseComponent from '@primevue/core/basecomponent'
import { getVNodeProp } from '@primevue/core/utils'
import CheckIcon from '@primevue/icons/check'
import ChevronDownIcon from '@primevue/icons/chevrondown'
import ChevronRightIcon from '@primevue/icons/chevronright'
import MinusIcon from '@primevue/icons/minus'
import SpinnerIcon from '@primevue/icons/spinner'
import Checkbox from 'primevue/checkbox'
import Ripple from 'primevue/ripple'
import { mergeProps } from 'vue'

export default {
  name: 'BodyCell',
  hostName: 'TreeTable',
  components: {
    Checkbox,
    ChevronRightIcon,
    ChevronDownIcon,
    CheckIcon,
    MinusIcon,
    SpinnerIcon,
  },
  directives: {
    ripple: Ripple,
  },
  extends: BaseComponent,
  props: {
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
  },
  emits: ['node-toggle', 'checkbox-toggle'],
  data() {
    return {
      styleObject: {},
    }
  },
  computed: {
    containerClass() {
      return [
        this.columnProp('bodyClass'),
        this.columnProp('class'),
        this.cx('bodyCell'),
      ]
    },
    containerStyle() {
      const bodyStyle = this.columnProp('bodyStyle')
      const columnStyle = this.columnProp('style')

      return this.columnProp('frozen')
        ? [columnStyle, bodyStyle, this.styleObject]
        : [columnStyle, bodyStyle]
    },
    togglerStyle() {
      return {
        marginLeft: `${this.level * this.indentation}rem`,
        visibility: this.leaf ? 'hidden' : 'visible',
      }
    },
    checkboxSelectionMode() {
      return this.selectionMode === 'checkbox'
    },
  },
  mounted() {
    if (this.columnProp('frozen')) {
      this.updateStickyPosition()
    }
  },
  updated() {
    if (this.columnProp('frozen')) {
      this.updateStickyPosition()
    }
  },
  methods: {
    toggle() {
      this.$emit('node-toggle', this.node)
    },
    columnProp(prop) {
      return getVNodeProp(this.column, prop)
    },
    getColumnPT(key) {
      const columnMetaData = {
        props: this.column.props,
        parent: {
          instance: this,
          props: this.$props,
          state: this.$data,
        },
        context: {
          index: this.index,
          selectable: this.$parentInstance.rowHover || this.$parentInstance.rowSelectionMode,
          selected: this.$parent.selected,
          frozen: this.columnProp('frozen'),
          scrollable: this.$parentInstance.scrollable,
          showGridlines: this.$parentInstance.showGridlines,
          size: this.$parentInstance?.size,
          node: this.node,
        },
      }

      return mergeProps(this.ptm(`column.${key}`, { column: columnMetaData }), this.ptm(`column.${key}`, columnMetaData), this.ptmo(this.getColumnProp(), key, columnMetaData))
    },
    getColumnProp() {
      return this.column.props && this.column.props.pt
        ? this.column.props.pt
        : undefined // @todo
    },
    getColumnCheckboxPT(key) {
      const columnMetaData = {
        props: this.column.props,
        parent: {
          instance: this,
          props: this.$props,
          state: this.$data,
        },
        context: {
          checked: this.checked,
          partialChecked: this.partialChecked,
          node: this.node,
        },
      }

      return mergeProps(this.ptm(`column.${key}`, { column: columnMetaData }), this.ptm(`column.${key}`, columnMetaData), this.ptmo(this.getColumnProp(), key, columnMetaData))
    },
    updateStickyPosition() {
      if (this.columnProp('frozen')) {
        const align = this.columnProp('alignFrozen')

        if (align === 'right') {
          let pos = 0
          const next = getNextElementSibling(this.$el, '[data-p-frozen-column="true"]')

          if (next) {
            pos = getOuterWidth(next) + parseFloat(next.style['inset-inline-end'] || 0)
          }

          this.styleObject.insetInlineEnd = `${pos}px`
        }
        else {
          let pos = 0
          const prev = getPreviousElementSibling(this.$el, '[data-p-frozen-column="true"]')

          if (prev) {
            pos = getOuterWidth(prev) + parseFloat(prev.style['inset-inline-start'] || 0)
          }

          this.styleObject.insetInlineStart = `${pos}px`
        }
      }
    },
    resolveFieldData(rowData, field) {
      return resolveFieldData(rowData, field)
    },
    toggleCheckbox() {
      this.$emit('checkbox-toggle')
    },
  },
}
</script>

<template>
  <td :style="containerStyle" :class="containerClass" role="cell" v-bind="{ ...getColumnPT('root'), ...getColumnPT('bodyCell') }" :data-p-frozen-column="columnProp('frozen')">
    <div :class="cx('bodyCellContent')" v-bind="getColumnPT('bodyCellContent')">
      <button v-if="columnProp('expander')" v-ripple type="button" :class="cx('nodeToggleButton')" :style="togglerStyle" tabindex="-1" v-bind="getColumnPT('nodeToggleButton')" data-pc-group-section="rowactionbutton" @click="toggle">
        <template v-if="node.loading && loadingMode === 'icon'">
          <component :is="templates.nodetoggleicon" v-if="templates.nodetoggleicon" />
          <!-- TODO: Deprecated since v4.0 -->
          <component :is="templates.nodetogglericon" v-if="templates.nodetogglericon" />
          <SpinnerIcon v-else spin v-bind="ptm('nodetoggleicon')" />
        </template>
        <template v-else>
          <component :is="column.children.rowtoggleicon" v-if="column.children && column.children.rowtoggleicon" :node="node" :expanded="expanded" :class="cx('nodeToggleIcon')" />
          <component :is="templates.nodetoggleicon" v-else-if="templates.nodetoggleicon" :node="node" :expanded="expanded" :class="cx('nodeToggleIcon')" />
          <!-- TODO: Deprecated since v4.0 -->
          <component :is="column.children.rowtogglericon" v-else-if="column.children && column.children.rowtogglericon" :node="node" :expanded="expanded" :class="cx('nodeToggleIcon')" />
          <component :is="node.expandedIcon ? 'span' : 'ChevronDownIcon'" v-else-if="expanded" :class="cx('nodeToggleIcon')" v-bind="getColumnPT('nodeToggleIcon')" />
          <component :is="node.collapsedIcon ? 'span' : 'ChevronRightIcon'" v-else :class="cx('nodeToggleIcon')" v-bind="getColumnPT('nodeToggleIcon')" />
        </template>
      </button>
      <Checkbox
        v-if="checkboxSelectionMode && columnProp('expander')"
        :model-value="checked"
        :binary="true"
        :class="cx('pcNodeCheckbox')"
        :disabled="node.selectable === false"
        :tabindex="-1"
        :indeterminate="partialChecked"
        :unstyled="unstyled"
        :pt="getColumnCheckboxPT('pcNodeCheckbox')"
        :data-p-partialchecked="partialChecked"
        @change="toggleCheckbox"
      >
        <template #icon="slotProps">
          <component :is="templates.checkboxicon" v-if="templates.checkboxicon" :checked="slotProps.checked" :partial-checked="partialChecked" :class="slotProps.class" />
        </template>
      </Checkbox>
      <component :is="column.children.body" v-if="column.children && column.children.body" :node="node" :column="column" />
      <template v-else>
        {{ resolveFieldData(node.data, columnProp('field')) }}
      </template>
    </div>
  </td>
</template>
