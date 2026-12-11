<script>
import { absolutePosition, addStyle, focus, getAttribute, isTouchDevice } from '@primeuix/utils/dom'
import { ZIndex } from '@primeuix/utils/zindex'
import { FilterOperator } from '@primevue/core/api'
import BaseComponent from '@primevue/core/basecomponent'
import { ConnectedOverlayScrollHandler } from '@primevue/core/utils'
import FilterIcon from '@primevue/icons/filter'
import FilterFillIcon from '@primevue/icons/filterfill'
import FilterSlashIcon from '@primevue/icons/filterslash'
import PlusIcon from '@primevue/icons/plus'
import TrashIcon from '@primevue/icons/trash'
import Button from 'primevue/button'
import FocusTrap from 'primevue/focustrap'
import OverlayEventBus from 'primevue/overlayeventbus'
import Portal from 'primevue/portal'
import Select from 'primevue/select'
import { mergeProps } from 'vue'

export default {
  name: 'ColumnFilter',
  hostName: 'DataTable',
  components: {
    Select,
    Button,
    Portal,
    FilterSlashIcon,
    FilterFillIcon,
    FilterIcon,
    TrashIcon,
    PlusIcon,
  },
  directives: {
    focustrap: FocusTrap,
  },
  extends: BaseComponent,
  props: {
    field: {
      type: String,
      default: null,
    },
    type: {
      type: String,
      default: 'text',
    },
    display: {
      type: String,
      default: null,
    },
    showMenu: {
      type: Boolean,
      default: true,
    },
    matchMode: {
      type: String,
      default: null,
    },
    showOperator: {
      type: Boolean,
      default: true,
    },
    showClearButton: {
      type: Boolean,
      default: true,
    },
    showApplyButton: {
      type: Boolean,
      default: true,
    },
    showMatchModes: {
      type: Boolean,
      default: true,
    },
    showAddButton: {
      type: Boolean,
      default: true,
    },
    matchModeOptions: {
      type: Array,
      default: null,
    },
    maxConstraints: {
      type: Number,
      default: 2,
    },
    filterElement: {
      type: Function,
      default: null,
    },
    filterHeaderTemplate: {
      type: Function,
      default: null,
    },
    filterFooterTemplate: {
      type: Function,
      default: null,
    },
    filterClearTemplate: {
      type: Function,
      default: null,
    },
    filterApplyTemplate: {
      type: Function,
      default: null,
    },
    filterIconTemplate: {
      type: Function,
      default: null,
    },
    filterAddIconTemplate: {
      type: Function,
      default: null,
    },
    filterRemoveIconTemplate: {
      type: Function,
      default: null,
    },
    filterClearIconTemplate: {
      type: Function,
      default: null,
    },
    filters: {
      type: Object,
      default: null,
    },
    filtersStore: {
      type: Object,
      default: null,
    },
    filterMenuClass: {
      type: String,
      default: null,
    },
    filterMenuStyle: {
      type: null,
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
    column: null,
  },
  emits: [
    'filter-change',
    'filter-apply',
    'operator-change',
    'matchmode-change',
    'constraint-add',
    'constraint-remove',
    'filter-clear',
    'apply-click',
  ],
  data() {
    return {
      overlayVisible: false,
      defaultMatchMode: null,
      defaultOperator: null,
    }
  },
  overlay: null,
  selfClick: false,
  overlayEventListener: null,
  computed: {
    showMenuButton() {
      return this.showMenu && (this.display === 'row'
        ? this.type !== 'boolean'
        : true)
    },
    overlayId() {
      return `${this.$id}_overlay`
    },
    matchModes() {
      return (
        this.matchModeOptions
        || this.$primevue.config.filterMatchModeOptions[this.type].map((key) => {
          return { label: this.$primevue.config.locale[key], value: key }
        })
      )
    },
    isShowMatchModes() {
      return this.type !== 'boolean' && this.showMatchModes && this.matchModes
    },
    operatorOptions() {
      return [
        { label: this.$primevue.config.locale.matchAll, value: FilterOperator.AND },
        { label: this.$primevue.config.locale.matchAny, value: FilterOperator.OR },
      ]
    },
    noFilterLabel() {
      return this.$primevue.config.locale ? this.$primevue.config.locale.noFilter : undefined
    },
    isShowOperator() {
      return this.showOperator && this.filters[this.field].operator
    },
    operator() {
      return this.filters[this.field].operator
    },
    fieldConstraints() {
      return this.filters[this.field].constraints || [this.filters[this.field]]
    },
    showRemoveIcon() {
      return this.fieldConstraints.length > 1
    },
    removeRuleButtonLabel() {
      return this.$primevue.config.locale ? this.$primevue.config.locale.removeRule : undefined
    },
    addRuleButtonLabel() {
      return this.$primevue.config.locale ? this.$primevue.config.locale.addRule : undefined
    },
    isShowAddConstraint() {
      return this.showAddButton && this.filters[this.field].operator && this.fieldConstraints && this.fieldConstraints.length < this.maxConstraints
    },
    clearButtonLabel() {
      return this.$primevue.config.locale ? this.$primevue.config.locale.clear : undefined
    },
    applyButtonLabel() {
      return this.$primevue.config.locale ? this.$primevue.config.locale.apply : undefined
    },
    columnFilterButtonAriaLabel() {
      return this.$primevue.config.locale?.aria
        ? (this.overlayVisible ? this.$primevue.config.locale.aria.hideFilterMenu : this.$primevue.config.locale.aria.showFilterMenu)
        : undefined
    },
    filterOperatorAriaLabel() {
      return this.$primevue.config.locale ? this.$primevue.config.locale.filterOperator : undefined
    },
    filterRuleAriaLabel() {
      return this.$primevue.config.locale ? this.$primevue.config.locale.filterConstraint : undefined
    },
    ptmHeaderFilterClearParams() {
      return {
        context: {
          hidden: this.hasRowFilter(),
        },
      }
    },
    ptmFilterMenuParams() {
      return {
        context: {
          overlayVisible: this.overlayVisible,
          active: this.hasFilter(),
        },
      }
    },
  },
  beforeUnmount() {
    if (this.overlayEventListener) {
      OverlayEventBus.off('overlay-click', this.overlayEventListener)
      this.overlayEventListener = null
    }

    if (this.overlay) {
      ZIndex.clear(this.overlay)
      this.onOverlayHide()
    }
  },
  mounted() {
    if (this.filters && this.filters[this.field]) {
      const fieldFilters = this.filters[this.field]

      if (fieldFilters.operator) {
        this.defaultMatchMode = fieldFilters.constraints[0].matchMode
        this.defaultOperator = fieldFilters.operator
      }
      else {
        this.defaultMatchMode = this.filters[this.field].matchMode
      }
    }
  },
  methods: {
    getColumnPT(key, params) {
      const columnMetaData = {
        props: this.column.props,
        parent: {
          instance: this,
          props: this.$props,
          state: this.$data,
        },
        ...params,
      }

      return mergeProps(this.ptm(`column.${key}`, { column: columnMetaData }), this.ptm(`column.${key}`, columnMetaData), this.ptmo(this.getColumnProp(), key, columnMetaData))
    },
    getColumnProp() {
      return this.column.props && this.column.props.pt
        ? this.column.props.pt
        : undefined
    },
    ptmFilterConstraintOptions(matchMode) {
      return {
        context: {
          highlighted: matchMode && this.isRowMatchModeSelected(matchMode.value),
        },
      }
    },
    clearFilter() {
      const _filters = { ...this.filters }

      if (_filters[this.field].operator) {
        _filters[this.field].constraints.splice(1)
        _filters[this.field].operator = this.defaultOperator
        _filters[this.field].constraints[0] = { value: null, matchMode: this.defaultMatchMode }
      }
      else {
        _filters[this.field].value = null
        _filters[this.field].matchMode = this.defaultMatchMode
      }

      this.$emit('filter-clear')
      this.$emit('filter-change', _filters)
      this.$emit('filter-apply')
      this.hide()
    },
    applyFilter() {
      this.$emit('apply-click', { field: this.field, constraints: this.filters[this.field] })
      this.$emit('filter-apply')
      this.hide()
    },
    hasFilter() {
      if (this.filtersStore) {
        const fieldFilter = this.filtersStore[this.field]

        if (fieldFilter) {
          if (fieldFilter.operator)
            return !this.isFilterBlank(fieldFilter.constraints[0].value)
          else return !this.isFilterBlank(fieldFilter.value)
        }
      }

      return false
    },
    hasRowFilter() {
      return this.filters[this.field] && !this.isFilterBlank(this.filters[this.field].value)
    },
    isFilterBlank(filter) {
      if (filter !== null && filter !== undefined) {
        if ((typeof filter === 'string' && filter.trim().length == 0) || (filter instanceof Array && filter.length == 0))
          return true
        else return false
      }

      return true
    },
    toggleMenu(event) {
      this.overlayVisible = !this.overlayVisible

      event.preventDefault()
    },
    onToggleButtonKeyDown(event) {
      switch (event.code) {
        case 'Enter':
        case 'NumpadEnter':
        case 'Space':
          this.toggleMenu(event)

          break

        case 'Escape':
          this.overlayVisible = false
          break
      }
    },
    onRowMatchModeChange(matchMode) {
      const _filters = { ...this.filters }

      _filters[this.field].matchMode = matchMode
      this.$emit('matchmode-change', { field: this.field, matchMode })
      this.$emit('filter-change', _filters)
      this.$emit('filter-apply')
      this.hide()
    },
    onRowMatchModeKeyDown(event) {
      const item = event.target

      switch (event.code) {
        case 'ArrowDown': {
          const nextItem = this.findNextItem(item)

          if (nextItem) {
            item.removeAttribute('tabindex')
            nextItem.tabIndex = '0'
            nextItem.focus()
          }

          event.preventDefault()
          break
        }

        case 'ArrowUp': {
          const prevItem = this.findPrevItem(item)

          if (prevItem) {
            item.removeAttribute('tabindex')
            prevItem.tabIndex = '0'
            prevItem.focus()
          }

          event.preventDefault()
          break
        }
      }
    },
    isRowMatchModeSelected(matchMode) {
      return this.filters[this.field].matchMode === matchMode
    },
    onOperatorChange(value) {
      const _filters = { ...this.filters }

      _filters[this.field].operator = value
      this.$emit('filter-change', _filters)

      this.$emit('operator-change', { field: this.field, operator: value })

      if (!this.showApplyButton) {
        this.$emit('filter-apply')
      }
    },
    onMenuMatchModeChange(value, index) {
      const _filters = { ...this.filters }

      _filters[this.field].constraints[index].matchMode = value
      this.$emit('matchmode-change', { field: this.field, matchMode: value, index })

      if (!this.showApplyButton) {
        this.$emit('filter-apply')
      }
    },
    addConstraint() {
      const _filters = { ...this.filters }
      const newConstraint = { value: null, matchMode: this.defaultMatchMode }

      _filters[this.field].constraints.push(newConstraint)
      this.$emit('constraint-add', { field: this.field, constraint: newConstraint })
      this.$emit('filter-change', _filters)

      if (!this.showApplyButton) {
        this.$emit('filter-apply')
      }
    },
    removeConstraint(index) {
      const _filters = { ...this.filters }
      const removedConstraint = _filters[this.field].constraints.splice(index, 1)

      this.$emit('constraint-remove', { field: this.field, constraint: removedConstraint })
      this.$emit('filter-change', _filters)

      if (!this.showApplyButton) {
        this.$emit('filter-apply')
      }
    },
    filterCallback() {
      this.$emit('filter-apply')
    },
    findNextItem(item) {
      const nextItem = item.nextElementSibling

      if (nextItem) {
        return getAttribute(nextItem, 'data-pc-section') === 'filterconstraintseparator'
          ? this.findNextItem(nextItem)
          : nextItem
      }
      else {
        return item.parentElement.firstElementChild
      }
    },
    findPrevItem(item) {
      const prevItem = item.previousElementSibling

      if (prevItem) {
        return getAttribute(prevItem, 'data-pc-section') === 'filterconstraintseparator'
          ? this.findPrevItem(prevItem)
          : prevItem
      }
      else {
        return item.parentElement.lastElementChild
      }
    },
    hide() {
      this.overlayVisible = false

      this.showMenuButton && focus(this.$refs.icon.$el)
    },
    onContentClick(event) {
      this.selfClick = true

      OverlayEventBus.emit('overlay-click', {
        originalEvent: event,
        target: this.overlay,
      })

      this.selfClick = false
    },
    onContentMouseDown() {
      this.selfClick = true
    },
    onOverlayEnter(el) {
      if (this.filterMenuStyle) {
        addStyle(this.overlay, this.filterMenuStyle)
      }

      ZIndex.set('overlay', el, this.$primevue.config.zIndex.overlay)
      addStyle(el, { position: 'absolute', top: '0' })
      absolutePosition(this.overlay, this.$refs.icon.$el)
      this.bindOutsideClickListener()
      this.bindScrollListener()
      this.bindResizeListener()

      this.overlayEventListener = (e) => {
        if (!this.isOutsideClicked(e.target)) {
          this.selfClick = true
        }
      }

      OverlayEventBus.on('overlay-click', this.overlayEventListener)
    },
    onOverlayAfterEnter() {
      this.overlay?.$focustrap?.autoFocus()
    },
    onOverlayLeave() {
      this.onOverlayHide()
    },
    onOverlayAfterLeave(el) {
      ZIndex.clear(el)
    },
    onOverlayHide() {
      this.unbindOutsideClickListener()
      this.unbindResizeListener()
      this.unbindScrollListener()
      this.overlay = null
      OverlayEventBus.off('overlay-click', this.overlayEventListener)
      this.overlayEventListener = null
    },
    overlayRef(el) {
      this.overlay = el
    },
    isOutsideClicked(target) {
      return !this.isTargetClicked(target) && this.overlay && !(this.overlay.isSameNode(target) || this.overlay.contains(target))
    },
    isTargetClicked(target) {
      return this.$refs.icon && (this.$refs.icon.$el.isSameNode(target) || this.$refs.icon.$el.contains(target))
    },
    bindOutsideClickListener() {
      if (!this.outsideClickListener) {
        this.outsideClickListener = (event) => {
          if (this.overlayVisible && !this.selfClick && this.isOutsideClicked(event.target)) {
            this.overlayVisible = false
          }

          this.selfClick = false
        }

        document.addEventListener('click', this.outsideClickListener, true)
      }
    },
    unbindOutsideClickListener() {
      if (this.outsideClickListener) {
        document.removeEventListener('click', this.outsideClickListener, true)
        this.outsideClickListener = null
        this.selfClick = false
      }
    },
    bindScrollListener() {
      if (!this.scrollHandler) {
        this.scrollHandler = new ConnectedOverlayScrollHandler(this.$refs.icon.$el, () => {
          if (this.overlayVisible) {
            this.hide()
          }
        })
      }

      this.scrollHandler.bindScrollListener()
    },
    unbindScrollListener() {
      if (this.scrollHandler) {
        this.scrollHandler.unbindScrollListener()
      }
    },
    bindResizeListener() {
      if (!this.resizeListener) {
        this.resizeListener = () => {
          if (this.overlayVisible && !isTouchDevice()) {
            this.hide()
          }
        }

        window.addEventListener('resize', this.resizeListener)
      }
    },
    unbindResizeListener() {
      if (this.resizeListener) {
        window.removeEventListener('resize', this.resizeListener)
        this.resizeListener = null
      }
    },
  },
}
</script>

<template>
  <div :class="cx('filter')" v-bind="getColumnPT('filter')">
    <div v-if="display === 'row'" :class="cx('filterElementContainer')" v-bind="{ ...filterInputProps, ...getColumnPT('filterElementContainer') }">
      <component :is="filterElement" :field="field" :filter-model="filters[field]" :filter-callback="filterCallback" />
    </div>
    <Button
      v-if="showMenuButton"
      ref="icon"
      :aria-label="columnFilterButtonAriaLabel"
      aria-haspopup="true"
      :aria-expanded="overlayVisible"
      :aria-controls="overlayVisible ? overlayId : undefined"
      :class="cx('pcColumnFilterButton')"
      :unstyled="unstyled"
      v-bind="{ ...getColumnPT('pcColumnFilterButton', ptmFilterMenuParams), ...filterButtonProps.filter }"
      @click="toggleMenu($event)"
      @keydown="onToggleButtonKeyDown($event)"
    >
      <template #icon="slotProps">
        <component :is="filterIconTemplate || (hasFilter() ? 'FilterFillIcon' : 'FilterIcon')" :class="slotProps.class" v-bind="getColumnPT('filterMenuIcon')" />
      </template>
    </Button>
    <Portal>
      <transition name="p-anchored-overlay" v-bind="getColumnPT('transition')" @enter="onOverlayEnter" @after-enter="onOverlayAfterEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave">
        <div
          v-if="overlayVisible"
          :id="overlayId"
          :ref="overlayRef"
          v-focustrap
          :aria-modal="overlayVisible"
          role="dialog"
          :class="[cx('filterOverlay'), filterMenuClass]"
          v-bind="getColumnPT('filterOverlay')"
          @keydown.escape="hide"
          @click="onContentClick"
          @mousedown="onContentMouseDown"
        >
          <component :is="filterHeaderTemplate" :field="field" :filter-model="filters[field]" :filter-callback="filterCallback" />
          <template v-if="display === 'row'">
            <ul :class="cx('filterConstraintList')" v-bind="getColumnPT('filterConstraintList')">
              <li
                v-for="(matchMode, i) of matchModes"
                :key="matchMode.label"
                :class="cx('filterConstraint', { matchMode })"
                :tabindex="i === 0 ? '0' : null"
                v-bind="getColumnPT('filterConstraint', ptmFilterConstraintOptions(matchMode))"
                @click="onRowMatchModeChange(matchMode.value)"
                @keydown="onRowMatchModeKeyDown($event)"
                @keydown.enter.prevent="onRowMatchModeChange(matchMode.value)"
              >
                {{ matchMode.label }}
              </li>
              <li :class="cx('filterConstraintSeparator')" v-bind="getColumnPT('filterConstraintSeparator')" />
              <li :class="cx('filterConstraint')" v-bind="getColumnPT('filterConstraint')" @click="clearFilter()" @keydown="onRowMatchModeKeyDown($event)" @keydown.enter="onRowClearItemClick()">
                {{ noFilterLabel }}
              </li>
            </ul>
          </template>
          <template v-else>
            <div v-if="isShowOperator" :class="cx('filterOperator')" v-bind="getColumnPT('filterOperator')">
              <Select
                :options="operatorOptions"
                :model-value="operator"
                :aria-label="filterOperatorAriaLabel"
                :class="cx('pcFilterOperatorDropdown')"
                option-label="label"
                option-value="value"
                :unstyled="unstyled"
                :pt="getColumnPT('pcFilterOperatorDropdown')"
                @update:model-value="onOperatorChange($event)"
              />
            </div>
            <div :class="cx('filterRuleList')" v-bind="getColumnPT('filterRuleList')">
              <div v-for="(fieldConstraint, i) of fieldConstraints" :key="i" :class="cx('filterRule')" v-bind="getColumnPT('filterRule')">
                <Select
                  v-if="isShowMatchModes"
                  :options="matchModes"
                  :model-value="fieldConstraint.matchMode"
                  :class="cx('pcFilterConstraintDropdown')"
                  option-label="label"
                  option-value="value"
                  :aria-label="filterRuleAriaLabel"
                  :unstyled="unstyled"
                  :pt="getColumnPT('pcFilterConstraintDropdown')"
                  @update:model-value="onMenuMatchModeChange($event, i)"
                />
                <component :is="filterElement" v-if="display === 'menu'" :field="field" :filter-model="fieldConstraint" :filter-callback="filterCallback" :apply-filter="applyFilter" />
                <div v-if="showRemoveIcon" v-bind="getColumnPT('filterRemove')">
                  <Button
                    type="button"
                    :class="cx('pcFilterRemoveRuleButton')"
                    :label="removeRuleButtonLabel"
                    :unstyled="unstyled"
                    v-bind="filterButtonProps.popover.removeRule"
                    :pt="getColumnPT('pcFilterRemoveRuleButton')"
                    @click="removeConstraint(i)"
                  >
                    <template #icon="iconProps">
                      <component :is="filterRemoveIconTemplate || 'TrashIcon'" :class="iconProps.class" v-bind="getColumnPT('pcFilterRemoveRuleButton').icon" />
                    </template>
                  </Button>
                </div>
              </div>
            </div>
            <div v-if="isShowAddConstraint" v-bind="getColumnPT('filterAddButtonContainer')">
              <Button
                type="button"
                :label="addRuleButtonLabel"
                icon-pos="left"
                :class="cx('pcFilterAddRuleButton')"
                :unstyled="unstyled"
                v-bind="filterButtonProps.popover.addRule"
                :pt="getColumnPT('pcFilterAddRuleButton')"
                @click="addConstraint()"
              >
                <template #icon="iconProps">
                  <component :is="filterAddIconTemplate || 'PlusIcon'" :class="iconProps.class" v-bind="getColumnPT('pcFilterAddRuleButton').icon" />
                </template>
              </Button>
            </div>
            <div :class="cx('filterButtonbar')" v-bind="getColumnPT('filterButtonbar')">
              <Button
                v-if="!filterClearTemplate && showClearButton"
                type="button"
                :class="cx('pcFilterClearButton')"
                :label="clearButtonLabel"
                :unstyled="unstyled"
                v-bind="filterButtonProps.popover.clear"
                :pt="getColumnPT('pcFilterClearButton')"
                @click="clearFilter()"
              />
              <component :is="filterClearTemplate" v-else :field="field" :filter-model="filters[field]" :filter-callback="clearFilter" />
              <template v-if="showApplyButton">
                <Button
                  v-if="!filterApplyTemplate"
                  type="button"
                  :class="cx('pcFilterApplyButton')"
                  :label="applyButtonLabel"
                  :unstyled="unstyled"
                  v-bind="filterButtonProps.popover.apply"
                  :pt="getColumnPT('pcFilterApplyButton')"
                  @click="applyFilter()"
                />
                <component :is="filterApplyTemplate" v-else :field="field" :filter-model="filters[field]" :filter-callback="applyFilter" />
              </template>
            </div>
          </template>
          <component :is="filterFooterTemplate" :field="field" :filter-model="filters[field]" :filter-callback="filterCallback" />
        </div>
      </transition>
    </Portal>
  </div>
</template>
