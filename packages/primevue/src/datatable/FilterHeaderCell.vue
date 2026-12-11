<script>
import { getNextElementSibling, getOuterWidth, getPreviousElementSibling } from '@primeuix/utils/dom'
import BaseComponent from '@primevue/core/basecomponent'
import { getVNodeProp } from '@primevue/core/utils'
import { mergeProps } from 'vue'
import ColumnFilter from './ColumnFilter.vue'
import HeaderCheckbox from './HeaderCheckbox.vue'

export default {
  name: 'FilterHeaderCell',
  hostName: 'DataTable',
  components: {
    DTHeaderCheckbox: HeaderCheckbox,
    DTColumnFilter: ColumnFilter,
  },
  extends: BaseComponent,
  props: {
    column: {
      type: Object,
      default: null,
    },
    index: {
      type: Number,
      default: null,
    },
    allRowsSelected: {
      type: Boolean,
      default: false,
    },
    empty: {
      type: Boolean,
      default: false,
    },
    display: {
      type: String,
      default: 'row',
    },
    filters: {
      type: Object,
      default: null,
    },
    filtersStore: {
      type: Object,
      default: null,
    },
    rowGroupMode: {
      type: String,
      default: null,
    },
    groupRowsBy: {
      type: [Array, String, Function],
      default: null,
    },
    filterInputProps: {
      type: null,
      default: null,
    },
    filterButtonProps: {
      type: null,
      default: null,
    },
  },
  emits: [
    'checkbox-change',
    'filter-change',
    'filter-apply',
    'operator-change',
    'matchmode-change',
    'constraint-add',
    'constraint-remove',
    'apply-click',
  ],
  data() {
    return {
      styleObject: {},
    }
  },
  computed: {
    getFilterColumnHeaderClass() {
      return [
        this.cx('headerCell', { column: this.column }),
        this.columnProp('filterHeaderClass'),
        this.columnProp('class'),
      ]
    },
    getFilterColumnHeaderStyle() {
      return this.columnProp('frozen')
        ? [
            this.columnProp('filterHeaderStyle'),
            this.columnProp('style'),
            this.styleObject,
          ]
        : [
            this.columnProp('filterHeaderStyle'),
            this.columnProp('style'),
          ]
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
    columnProp(prop) {
      return getVNodeProp(this.column, prop)
    },
    getColumnPT(key) {
      if (!this.column)
        return null

      const columnMetaData = {
        props: this.column.props,
        parent: {
          instance: this,
          props: this.$props,
          state: this.$data,
        },
        context: {
          index: this.index,
        },
      }

      return mergeProps(this.ptm(`column.${key}`, { column: columnMetaData }), this.ptm(`column.${key}`, columnMetaData), this.ptmo(this.getColumnProp(), key, columnMetaData))
    },
    getColumnProp() {
      return this.column.props && this.column.props.pt
        ? this.column.props.pt
        : undefined // @todo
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
  },
}
</script>

<template>
  <th
    v-if="!columnProp('hidden') && (rowGroupMode !== 'subheader' || groupRowsBy !== columnProp('field'))"
    :style="getFilterColumnHeaderStyle"
    :class="getFilterColumnHeaderClass"
    v-bind="{ ...getColumnPT('root'), ...getColumnPT('headerCell') }"
    :data-p-frozen-column="columnProp('frozen')"
  >
    <DTHeaderCheckbox v-if="columnProp('selectionMode') === 'multiple'" :checked="allRowsSelected" :disabled="empty" :column="column" :unstyled="unstyled" :pt="pt" @change="$emit('checkbox-change', $event)" />
    <DTColumnFilter
      v-if="column.children && column.children.filter"
      :field="columnProp('filterField') || columnProp('field')"
      :type="columnProp('dataType')"
      display="row"
      :show-menu="columnProp('showFilterMenu')"
      :filter-element="column.children && column.children.filter"
      :filter-header-template="column.children && column.children.filterheader"
      :filter-footer-template="column.children && column.children.filterfooter"
      :filter-clear-template="column.children && column.children.filterclear"
      :filter-apply-template="column.children && column.children.filterapply"
      :filter-icon-template="column.children && column.children.filtericon"
      :filter-add-icon-template="column.children && column.children.filteraddicon"
      :filter-remove-icon-template="column.children && column.children.filterremoveicon"
      :filter-clear-icon-template="column.children && column.children.filterclearicon"
      :filters="filters"
      :filters-store="filtersStore"
      :filter-input-props="filterInputProps"
      :filter-button-props="filterButtonProps"
      :filter-menu-style="columnProp('filterMenuStyle')"
      :filter-menu-class="columnProp('filterMenuClass')"
      :show-operator="columnProp('showFilterOperator')"
      :show-clear-button="columnProp('showClearButton')"
      :show-apply-button="columnProp('showApplyButton')"
      :show-match-modes="columnProp('showFilterMatchModes')"
      :show-add-button="columnProp('showAddButton')"
      :match-mode-options="columnProp('filterMatchModeOptions')"
      :max-constraints="columnProp('maxConstraints')"
      :column="column"
      :unstyled="unstyled"
      :pt="pt"
      @filter-change="$emit('filter-change', $event)"
      @filter-apply="$emit('filter-apply')"
      @operator-change="$emit('operator-change', $event)"
      @matchmode-change="$emit('matchmode-change', $event)"
      @constraint-add="$emit('constraint-add', $event)"
      @constraint-remove="$emit('constraint-remove', $event)"
      @apply-click="$emit('apply-click', $event)"
    />
  </th>
</template>
