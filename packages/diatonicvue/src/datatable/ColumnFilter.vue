<script setup lang="ts">
import type { ComponentPublicInstance, PropType } from 'vue'
import { FilterOperator } from '@diatonicvue/core/api'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { ConnectedOverlayScrollHandler } from '@diatonicvue/core/utils'
import FilterIcon from '@diatonicvue/icons/filter'
import FilterFillIcon from '@diatonicvue/icons/filterfill'
import PlusIcon from '@diatonicvue/icons/plus'
import TrashIcon from '@diatonicvue/icons/trash'
import { absolutePosition, addStyle, focus, getAttribute, isTouchDevice } from 'diatonicuix/utils/dom'
import { ZIndex } from 'diatonicuix/utils/zindex'
import Button from 'diatonicvue/button'
import vFocustrap from 'diatonicvue/focustrap'
import OverlayEventBus from 'diatonicvue/overlayeventbus'
import Portal from 'diatonicvue/portal'
import Select from 'diatonicvue/select'
import { computed, mergeProps, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

// NB: the original imports `FilterSlashIcon` and registers it under
// `components` but never references it (no template tag, no string `:is`
// fallback) → dead import, removed.

defineOptions({
  name: 'ColumnFilter',
  // The original declares `hostName: 'DataTable'` — ColumnFilter has no own
  // style, so the host walk resolves DataTable's facade (and DataTableStyle)
  // through the `$parentInstance` chain (ToastMessage/TreeNode precedent).
  hostName: 'DataTable',
})

const props = defineProps({
  ...baseComponentProps,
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
    type: Array as PropType<{ label: string, value: string }[]>,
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
  // NB: the original declares `column: null` (runtime-normalizes to `{}` —
  // untyped, no default) → kept byte-identical.
  column: null,
})

const emit = defineEmits([
  'filter-change',
  'filter-apply',
  'operator-change',
  'matchmode-change',
  'constraint-add',
  'constraint-remove',
  'filter-clear',
  'apply-click',
])

// The original's mutable instance fields (root-level custom options) →
// closure lets with the original initial values. `outsideClickListener`,
// `scrollHandler` and `resizeListener` were NOT declared on the original
// (implicitly undefined until assigned) → no initializer here either.
// The `$focustrap` read in `onOverlayAfterEnter` targets a property the
// FocusTrap directive never sets (grep-verified, no writer in source) —
// kept byte-identical, so the element shape types it structurally.
let overlay: (HTMLElement & { $focustrap?: { autoFocus: () => void } }) | null = null
let selfClick = false
// OverlayEventBus's Handler contract is `(evt: unknown) => void`; the
// 'overlay-click' payload carries the clicked overlay's `target`.
let overlayEventListener: ((e: unknown) => void) | null = null
let outsideClickListener: ((event: MouseEvent) => void) | null
let scrollHandler: ConnectedOverlayScrollHandler | null
let resizeListener: (() => void) | null

// Mirrors the original's data() { overlayVisible, defaultMatchMode,
// defaultOperator } — refs for reactivity + the reactive mirror for the
// facade's `$data` surface PT callbacks read (`parent.state`).
const overlayVisible = ref(false)
const defaultMatchMode = ref(null)
const defaultOperator = ref(null)
const state = reactive({ overlayVisible, defaultMatchMode, defaultOperator })

const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { state, exposed })

const showMenuButton = computed(() => {
  return props.showMenu && (props.display === 'row'
    ? props.type !== 'boolean'
    : true)
})

const overlayId = computed(() => {
  return `${base.hostInstance.$id}_overlay`
})

const matchModes = computed(() => {
  return (
    props.matchModeOptions
    || base.hostInstance.$diatonicvue.config.filterMatchModeOptions[props.type].map((key: string) => {
      return { label: base.hostInstance.$diatonicvue.config.locale[key], value: key }
    })
  )
})

const isShowMatchModes = computed(() => {
  return props.type !== 'boolean' && props.showMatchModes && matchModes.value
})

const operatorOptions = computed(() => {
  return [
    { label: base.hostInstance.$diatonicvue.config.locale.matchAll, value: FilterOperator.AND },
    { label: base.hostInstance.$diatonicvue.config.locale.matchAny, value: FilterOperator.OR },
  ]
})

const noFilterLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale ? base.hostInstance.$diatonicvue.config.locale.noFilter : undefined
})

const isShowOperator = computed(() => {
  return props.showOperator && props.filters[props.field].operator
})

const operator = computed(() => {
  return props.filters[props.field].operator
})

const fieldConstraints = computed(() => {
  return props.filters[props.field].constraints || [props.filters[props.field]]
})

const showRemoveIcon = computed(() => {
  return fieldConstraints.value.length > 1
})

const removeRuleButtonLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale ? base.hostInstance.$diatonicvue.config.locale.removeRule : undefined
})

const addRuleButtonLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale ? base.hostInstance.$diatonicvue.config.locale.addRule : undefined
})

const isShowAddConstraint = computed(() => {
  return props.showAddButton && props.filters[props.field].operator && fieldConstraints.value && fieldConstraints.value.length < props.maxConstraints
})

const clearButtonLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale ? base.hostInstance.$diatonicvue.config.locale.clear : undefined
})

const applyButtonLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale ? base.hostInstance.$diatonicvue.config.locale.apply : undefined
})

const columnFilterButtonAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale?.aria
    ? (overlayVisible.value ? base.hostInstance.$diatonicvue.config.locale.aria.hideFilterMenu : base.hostInstance.$diatonicvue.config.locale.aria.showFilterMenu)
    : undefined
})

const filterOperatorAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale ? base.hostInstance.$diatonicvue.config.locale.filterOperator : undefined
})

const filterRuleAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale ? base.hostInstance.$diatonicvue.config.locale.filterConstraint : undefined
})

const ptmHeaderFilterClearParams = computed(() => {
  return {
    context: {
      hidden: hasRowFilter(),
    },
  }
})

const ptmFilterMenuParams = computed(() => {
  return {
    context: {
      overlayVisible: overlayVisible.value,
      active: hasFilter(),
    },
  }
})

function getColumnPT(key: string, params?: Record<string, unknown>) {
  const columnMetaData = {
    props: props.column.props,
    parent: {
      instance: base.hostInstance,
      props,
      state: base.hostInstance.$data,
    },
    ...params,
  }

  return mergeProps(base.ptm(`column.${key}`, { column: columnMetaData }), base.ptm(`column.${key}`, columnMetaData), base.ptmo(getColumnProp(), key, columnMetaData))
}

function getColumnProp() {
  return props.column.props && props.column.props.pt
    ? props.column.props.pt
    : undefined
}

function ptmFilterConstraintOptions(matchMode: { label: string, value: string }) {
  return {
    context: {
      highlighted: matchMode && isRowMatchModeSelected(matchMode.value),
    },
  }
}

function clearFilter() {
  const _filters = { ...props.filters }

  if (_filters[props.field].operator) {
    _filters[props.field].constraints.splice(1)
    _filters[props.field].operator = defaultOperator.value
    _filters[props.field].constraints[0] = { value: null, matchMode: defaultMatchMode.value }
  }
  else {
    _filters[props.field].value = null
    _filters[props.field].matchMode = defaultMatchMode.value
  }

  emit('filter-clear')
  emit('filter-change', _filters)
  emit('filter-apply')
  hide()
}

function applyFilter() {
  emit('apply-click', { field: props.field, constraints: props.filters[props.field] })
  emit('filter-apply')
  hide()
}

function hasFilter() {
  if (props.filtersStore) {
    const fieldFilter = props.filtersStore[props.field]

    if (fieldFilter) {
      if (fieldFilter.operator)
        return !isFilterBlank(fieldFilter.constraints[0].value)
      else return !isFilterBlank(fieldFilter.value)
    }
  }

  return false
}

function hasRowFilter() {
  return props.filters[props.field] && !isFilterBlank(props.filters[props.field].value)
}

function isFilterBlank(filter: unknown) {
  if (filter !== null && filter !== undefined) {
    if ((typeof filter === 'string' && filter.trim().length == 0) || (filter instanceof Array && filter.length == 0))
      return true
    else return false
  }

  return true
}

function toggleMenu(event: Event) {
  overlayVisible.value = !overlayVisible.value

  event.preventDefault()
}

function onToggleButtonKeyDown(event: KeyboardEvent) {
  switch (event.code) {
    case 'Enter':
    case 'NumpadEnter':
    case 'Space':
      toggleMenu(event)

      break

    case 'Escape':
      overlayVisible.value = false
      break
  }
}

function onRowMatchModeChange(matchMode: string) {
  const _filters = { ...props.filters }

  _filters[props.field].matchMode = matchMode
  emit('matchmode-change', { field: props.field, matchMode })
  emit('filter-change', _filters)
  emit('filter-apply')
  hide()
}

function onRowMatchModeKeyDown(event: KeyboardEvent) {
  const item = event.target as HTMLElement

  switch (event.code) {
    case 'ArrowDown': {
      const nextItem = findNextItem(item)

      if (nextItem) {
        item.removeAttribute('tabindex')
        nextItem.tabIndex = '0' as unknown as number
        nextItem.focus()
      }

      event.preventDefault()
      break
    }

    case 'ArrowUp': {
      const prevItem = findPrevItem(item)

      if (prevItem) {
        item.removeAttribute('tabindex')
        prevItem.tabIndex = '0' as unknown as number
        prevItem.focus()
      }

      event.preventDefault()
      break
    }
  }
}

function isRowMatchModeSelected(matchMode: string) {
  return props.filters[props.field].matchMode === matchMode
}

function onOperatorChange(value: string) {
  const _filters = { ...props.filters }

  _filters[props.field].operator = value
  emit('filter-change', _filters)

  emit('operator-change', { field: props.field, operator: value })

  if (!props.showApplyButton) {
    emit('filter-apply')
  }
}

function onMenuMatchModeChange(value: string, index: number) {
  const _filters = { ...props.filters }

  _filters[props.field].constraints[index].matchMode = value
  emit('matchmode-change', { field: props.field, matchMode: value, index })

  if (!props.showApplyButton) {
    emit('filter-apply')
  }
}

function addConstraint() {
  const _filters = { ...props.filters }
  const newConstraint = { value: null, matchMode: defaultMatchMode.value }

  _filters[props.field].constraints.push(newConstraint)
  emit('constraint-add', { field: props.field, constraint: newConstraint })
  emit('filter-change', _filters)

  if (!props.showApplyButton) {
    emit('filter-apply')
  }
}

function removeConstraint(index: number) {
  const _filters = { ...props.filters }
  const removedConstraint = _filters[props.field].constraints.splice(index, 1)

  emit('constraint-remove', { field: props.field, constraint: removedConstraint })
  emit('filter-change', _filters)

  if (!props.showApplyButton) {
    emit('filter-apply')
  }
}

function filterCallback() {
  emit('filter-apply')
}

function findNextItem(item: HTMLElement): HTMLElement | null {
  const nextItem = item.nextElementSibling as HTMLElement | null

  if (nextItem) {
    return getAttribute(nextItem, 'data-pc-section') === 'filterconstraintseparator'
      ? findNextItem(nextItem)
      : nextItem
  }
  else {
    return item.parentElement!.firstElementChild as HTMLElement | null
  }
}

function findPrevItem(item: HTMLElement): HTMLElement | null {
  const prevItem = item.previousElementSibling as HTMLElement | null

  if (prevItem) {
    return getAttribute(prevItem, 'data-pc-section') === 'filterconstraintseparator'
      ? findPrevItem(prevItem)
      : prevItem
  }
  else {
    return item.parentElement!.lastElementChild as HTMLElement | null
  }
}

function hide() {
  overlayVisible.value = false

  showMenuButton.value && focus(base.hostInstance.$refs.icon.$el)
}

function onContentClick(event: MouseEvent) {
  selfClick = true

  OverlayEventBus.emit('overlay-click', {
    originalEvent: event,
    target: overlay,
  })

  selfClick = false
}

function onContentMouseDown() {
  selfClick = true
}

function onOverlayEnter(el: Element) {
  if (props.filterMenuStyle) {
    addStyle(overlay!, props.filterMenuStyle)
  }

  ZIndex.set('overlay', el as HTMLElement, base.hostInstance.$diatonicvue.config.zIndex.overlay)
  addStyle(el as HTMLElement, { position: 'absolute', top: '0' })
  absolutePosition(overlay!, base.hostInstance.$refs.icon.$el)
  bindOutsideClickListener()
  bindScrollListener()
  bindResizeListener()

  overlayEventListener = (e: unknown) => {
    if (!isOutsideClicked((e as { target: Node | null }).target)) {
      selfClick = true
    }
  }

  OverlayEventBus.on('overlay-click', overlayEventListener)
}

function onOverlayAfterEnter() {
  overlay?.$focustrap?.autoFocus()
}

function onOverlayLeave() {
  onOverlayHide()
}

function onOverlayAfterLeave(el: Element) {
  ZIndex.clear(el as HTMLElement)
}

function onOverlayHide() {
  unbindOutsideClickListener()
  unbindResizeListener()
  unbindScrollListener()
  overlay = null
  OverlayEventBus.off('overlay-click', overlayEventListener!)
  overlayEventListener = null
}

function overlayRef(el: Element | ComponentPublicInstance | null) {
  // :ref on a <div> — an element at runtime, never a component instance
  overlay = el as HTMLElement | null
}

function isOutsideClicked(target: Node | null) {
  return !isTargetClicked(target) && overlay && !(overlay.isSameNode(target) || overlay.contains(target) || isNestedOverlayClicked(target))
}

function isTargetClicked(target: Node | null) {
  return base.hostInstance.$refs.icon && (base.hostInstance.$refs.icon.$el.isSameNode(target) || base.hostInstance.$refs.icon.$el.contains(target))
}

// Teleported nested overlays — the match-mode/operator dropdowns, or a custom
// #filter Select/MultiSelect/DatePicker — render into <body> via Portal, so
// they live outside this overlay's DOM subtree. A click on one would otherwise
// be misread as an outside click and dismiss the filter menu before the change
// is made. (The option rows even carry @click.stop, so the nested component's
// own 'overlay-click' announcement never reaches us.) DiatonicVue marks those
// overlays with data-pc-section "overlay"/"panel"; treat a click inside one as
// inside. Mirrors BodyCell's edit-mode outside-click guard.
function isNestedOverlayClicked(target: Node | null) {
  return target instanceof Element && !!target.closest('[data-pc-section="overlay"], [data-pc-section="panel"]')
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: MouseEvent) => {
      if (overlayVisible.value && !selfClick && isOutsideClicked(event.target as Node | null)) {
        overlayVisible.value = false
      }

      selfClick = false
    }

    document.addEventListener('click', outsideClickListener, true)
  }
}

function unbindOutsideClickListener() {
  if (outsideClickListener) {
    document.removeEventListener('click', outsideClickListener, true)
    outsideClickListener = null
    selfClick = false
  }
}

function bindScrollListener() {
  if (!scrollHandler) {
    scrollHandler = new ConnectedOverlayScrollHandler(base.hostInstance.$refs.icon.$el, () => {
      if (overlayVisible.value) {
        hide()
      }
    })
  }

  scrollHandler.bindScrollListener()
}

function unbindScrollListener() {
  if (scrollHandler) {
    scrollHandler.unbindScrollListener()
  }
}

function bindResizeListener() {
  if (!resizeListener) {
    resizeListener = () => {
      if (overlayVisible.value && !isTouchDevice()) {
        hide()
      }
    }

    window.addEventListener('resize', resizeListener)
  }
}

function unbindResizeListener() {
  if (resizeListener) {
    window.removeEventListener('resize', resizeListener)
    resizeListener = null
  }
}

onMounted(() => {
  if (props.filters && props.filters[props.field]) {
    const fieldFilters = props.filters[props.field]

    if (fieldFilters.operator) {
      defaultMatchMode.value = fieldFilters.constraints[0].matchMode
      defaultOperator.value = fieldFilters.operator
    }
    else {
      defaultMatchMode.value = props.filters[props.field].matchMode
    }
  }
})

onBeforeUnmount(() => {
  if (overlayEventListener) {
    OverlayEventBus.off('overlay-click', overlayEventListener)
    overlayEventListener = null
  }

  if (overlay) {
    ZIndex.clear(overlay)
    onOverlayHide()
  }
})

Object.assign(exposed, {
  overlayVisible,
  defaultMatchMode,
  defaultOperator,
  showMenuButton,
  overlayId,
  matchModes,
  isShowMatchModes,
  operatorOptions,
  noFilterLabel,
  isShowOperator,
  operator,
  fieldConstraints,
  showRemoveIcon,
  removeRuleButtonLabel,
  addRuleButtonLabel,
  isShowAddConstraint,
  clearButtonLabel,
  applyButtonLabel,
  columnFilterButtonAriaLabel,
  filterOperatorAriaLabel,
  filterRuleAriaLabel,
  ptmHeaderFilterClearParams,
  ptmFilterMenuParams,
  getColumnPT,
  getColumnProp,
  ptmFilterConstraintOptions,
  clearFilter,
  applyFilter,
  hasFilter,
  hasRowFilter,
  isFilterBlank,
  toggleMenu,
  onToggleButtonKeyDown,
  onRowMatchModeChange,
  onRowMatchModeKeyDown,
  isRowMatchModeSelected,
  onOperatorChange,
  onMenuMatchModeChange,
  addConstraint,
  removeConstraint,
  filterCallback,
  findNextItem,
  findPrevItem,
  hide,
  onContentClick,
  onContentMouseDown,
  onOverlayEnter,
  onOverlayAfterEnter,
  onOverlayLeave,
  onOverlayAfterLeave,
  onOverlayHide,
  overlayRef,
  isOutsideClicked,
  isTargetClicked,
  bindOutsideClickListener,
  unbindOutsideClickListener,
  bindScrollListener,
  unbindScrollListener,
  bindResizeListener,
  unbindResizeListener,
})
</script>

<template>
  <div :class="base.cx('filter')" v-bind="getColumnPT('filter')">
    <div v-if="display === 'row'" :class="base.cx('filterElementContainer')" v-bind="{ ...filterInputProps, ...getColumnPT('filterElementContainer') }">
      <component :is="filterElement" :field="field" :filterModel="filters[field]" :filterCallback="filterCallback" />
    </div>
    <Button
      v-if="showMenuButton"
      ref="icon"
      :aria-label="columnFilterButtonAriaLabel"
      aria-haspopup="true"
      :aria-expanded="overlayVisible"
      :aria-controls="overlayVisible ? overlayId : undefined"
      :class="base.cx('pcColumnFilterButton')"
      :unstyled="unstyled"
      v-bind="{ ...getColumnPT('pcColumnFilterButton', ptmFilterMenuParams), ...filterButtonProps.filter }"
      @click="toggleMenu($event)"
      @keydown="onToggleButtonKeyDown($event)"
    >
      <template #icon="slotProps">
        <component :is="filterIconTemplate || (hasFilter() ? FilterFillIcon : FilterIcon)" :class="slotProps.class" v-bind="getColumnPT('filterMenuIcon')" />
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
          :class="[base.cx('filterOverlay'), filterMenuClass]"
          v-bind="getColumnPT('filterOverlay')"
          @keydown.escape="hide"
          @click="onContentClick"
          @mousedown="onContentMouseDown"
        >
          <component :is="filterHeaderTemplate" :field="field" :filterModel="filters[field]" :filterCallback="filterCallback" />
          <template v-if="display === 'row'">
            <ul :class="base.cx('filterConstraintList')" v-bind="getColumnPT('filterConstraintList')">
              <li
                v-for="(matchMode, i) of matchModes"
                :key="matchMode.label"
                :class="base.cx('filterConstraint', { matchMode })"
                :tabindex="i === 0 ? '0' : undefined"
                v-bind="getColumnPT('filterConstraint', ptmFilterConstraintOptions(matchMode))"
                @click="onRowMatchModeChange(matchMode.value)"
                @keydown="onRowMatchModeKeyDown($event)"
                @keydown.enter.prevent="onRowMatchModeChange(matchMode.value)"
              >
                {{ matchMode.label }}
              </li>
              <li :class="base.cx('filterConstraintSeparator')" v-bind="getColumnPT('filterConstraintSeparator')" />
              <li :class="base.cx('filterConstraint')" v-bind="getColumnPT('filterConstraint')" @click="clearFilter()" @keydown="onRowMatchModeKeyDown($event)" @keydown.enter="clearFilter()">
                {{ noFilterLabel }}
              </li>
            </ul>
          </template>
          <template v-else>
            <div v-if="isShowOperator" :class="base.cx('filterOperator')" v-bind="getColumnPT('filterOperator')">
              <Select
                :options="operatorOptions"
                :model-value="operator"
                :aria-label="filterOperatorAriaLabel"
                :class="base.cx('pcFilterOperatorDropdown')"
                option-label="label"
                option-value="value"
                :unstyled="unstyled"
                :pt="getColumnPT('pcFilterOperatorDropdown')"
                @update:model-value="onOperatorChange($event as string)"
              />
            </div>
            <div :class="base.cx('filterRuleList')" v-bind="getColumnPT('filterRuleList')">
              <div v-for="(fieldConstraint, i) of fieldConstraints" :key="i" :class="base.cx('filterRule')" v-bind="getColumnPT('filterRule')">
                <Select
                  v-if="isShowMatchModes"
                  :options="matchModes"
                  :model-value="fieldConstraint.matchMode"
                  :class="base.cx('pcFilterConstraintDropdown')"
                  option-label="label"
                  option-value="value"
                  :aria-label="filterRuleAriaLabel"
                  :unstyled="unstyled"
                  :pt="getColumnPT('pcFilterConstraintDropdown')"
                  @update:model-value="onMenuMatchModeChange($event as string, Number(i))"
                />
                <component :is="filterElement" v-if="display === 'menu'" :field="field" :filterModel="fieldConstraint" :filterCallback="filterCallback" :applyFilter="applyFilter" />
                <div v-if="showRemoveIcon" v-bind="getColumnPT('filterRemove')">
                  <Button
                    type="button"
                    :class="base.cx('pcFilterRemoveRuleButton')"
                    :label="removeRuleButtonLabel"
                    :unstyled="unstyled"
                    v-bind="filterButtonProps.popover.removeRule"
                    :pt="getColumnPT('pcFilterRemoveRuleButton')"
                    @click="removeConstraint(Number(i))"
                  >
                    <template #icon="iconProps">
                      <component :is="filterRemoveIconTemplate || TrashIcon" :class="iconProps.class" v-bind="(getColumnPT('pcFilterRemoveRuleButton').icon as Record<string, unknown>)" />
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
                :class="base.cx('pcFilterAddRuleButton')"
                :unstyled="unstyled"
                v-bind="filterButtonProps.popover.addRule"
                :pt="getColumnPT('pcFilterAddRuleButton')"
                @click="addConstraint()"
              >
                <template #icon="iconProps">
                  <component :is="filterAddIconTemplate || PlusIcon" :class="iconProps.class" v-bind="(getColumnPT('pcFilterAddRuleButton').icon as Record<string, unknown>)" />
                </template>
              </Button>
            </div>
            <div :class="base.cx('filterButtonbar')" v-bind="getColumnPT('filterButtonbar')">
              <Button
                v-if="!filterClearTemplate && showClearButton"
                type="button"
                :class="base.cx('pcFilterClearButton')"
                :label="clearButtonLabel"
                :unstyled="unstyled"
                v-bind="filterButtonProps.popover.clear"
                :pt="getColumnPT('pcFilterClearButton')"
                @click="clearFilter()"
              />
              <component :is="filterClearTemplate" v-else :field="field" :filterModel="filters[field]" :filterCallback="clearFilter" />
              <template v-if="showApplyButton">
                <Button
                  v-if="!filterApplyTemplate"
                  type="button"
                  :class="base.cx('pcFilterApplyButton')"
                  :label="applyButtonLabel"
                  :unstyled="unstyled"
                  v-bind="filterButtonProps.popover.apply"
                  :pt="getColumnPT('pcFilterApplyButton')"
                  @click="applyFilter()"
                />
                <component :is="filterApplyTemplate" v-else :field="field" :filterModel="filters[field]" :filterCallback="applyFilter" />
              </template>
            </div>
          </template>
          <component :is="filterFooterTemplate" :field="field" :filterModel="filters[field]" :filterCallback="filterCallback" />
        </div>
      </transition>
    </Portal>
  </div>
</template>
