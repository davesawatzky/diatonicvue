<script>
import { getNextElementSibling, getOuterWidth, getPreviousElementSibling } from '@primeuix/utils/dom'
import BaseComponent from '@primevue/core/basecomponent'
import { getVNodeProp } from '@primevue/core/utils'
import { mergeProps } from 'vue'

export default {
  name: 'FooterCell',
  hostName: 'DataTable',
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
  },
  data() {
    return {
      styleObject: {},
    }
  },
  computed: {
    containerClass() {
      return [
        this.columnProp('footerClass'),
        this.columnProp('class'),
        this.cx('footerCell'),
      ]
    },
    containerStyle() {
      const bodyStyle = this.columnProp('footerStyle')
      const columnStyle = this.columnProp('style')

      return this.columnProp('frozen')
        ? [columnStyle, bodyStyle, this.styleObject]
        : [columnStyle, bodyStyle]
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
      const columnMetaData = {
        props: this.column.props,
        parent: {
          instance: this,
          props: this.$props,
          state: this.$data,
        },
        context: {
          index: this.index,
          size: this.$parentInstance?.$parentInstance?.size,
          showGridlines: this.$parentInstance?.$parentInstance?.showGridlines || false,
        },
      }

      return mergeProps(this.ptm(`column.${key}`, { column: columnMetaData }), this.ptm(`column.${key}`, columnMetaData), this.ptmo(this.getColumnProp(), key, columnMetaData))
    },
    getColumnProp() {
      return this.column.props && this.column.props.pt
        ? this.column.props.pt
        : undefined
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
  <td :style="containerStyle" :class="containerClass" role="cell" :colspan="columnProp('colspan')" :rowspan="columnProp('rowspan')" v-bind="{ ...getColumnPT('root'), ...getColumnPT('footerCell') }" :data-p-frozen-column="columnProp('frozen')">
    <component :is="column.children.footer" v-if="column.children && column.children.footer" :column="column" />
    <span v-if="columnProp('footer')" :class="cx('columnFooter')" v-bind="getColumnPT('columnFooter')">{{ columnProp('footer') }}</span>
  </td>
</template>
