<script setup lang="ts">
import { findSingle, focus, getAttribute, getOffset, getWidth } from '@primeuix/utils/dom'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import ChevronLeftIcon from '@primevue/icons/chevronleft'
import ChevronRightIcon from '@primevue/icons/chevronright'
import vRipple from 'primevue/ripple'
import TabViewStyle from 'primevue/tabview/style'
import { computed, mergeProps, onMounted, onUpdated, provide, reactive, ref, useSlots, watch } from 'vue'

defineOptions({
  name: 'TabView',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseTabView.vue props (verbatim — <script setup> has no props inheritance)
  activeIndex: {
    type: Number,
    default: 0,
  },
  lazy: {
    type: Boolean,
    default: false,
  },
  scrollable: {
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
  prevButtonProps: {
    type: null,
    default: null,
  },
  nextButtonProps: {
    type: null,
    default: null,
  },
  prevIcon: {
    type: String,
    default: undefined,
  },
  nextIcon: {
    type: String,
    default: undefined,
  },
})

const emit = defineEmits(['update:activeIndex', 'tab-change', 'tab-click'])

// Mirrors the original's `data()` state. The reactive mirror backs the
// facade's `$data` (TabView.d.ts declares TabViewState) — the same channel
// `getTabPT`'s tabMetaData `parent.state` exposes to user PT functions
// (Accordion precedent); reactive unwraps the nested refs so reads/writes
// stay in sync.
const d_activeIndex = ref(props.activeIndex)
const isPrevButtonDisabled = ref(true)
const isNextButtonDisabled = ref(false)
const state = reactive({ d_activeIndex, isPrevButtonDisabled, isNextButtonDisabled })

// TabViewStyle's tab callbacks read instance.getTabProp / instance.d_activeIndex
// through the facade (the exposed read unrefs the ref).
const styleExposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { style: TabViewStyle, exposed: styleExposed, state })

// Provide $pcTabs (undefined — BaseTabView's backwards-compatibility key so
// <TabPanel> does not break inside <TabView>), $pcTabView and $parentInstance
// (mirroring BaseTabView's provide topology).
provide('$pcTabs', undefined)
provide('$pcTabView', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { $id } = base
const slots = useSlots()

// String template refs (the original read `this.$refs.content` & co.).
const content = ref<any>(null)
const nav = ref<any>(null)
const inkbar = ref<any>(null)
const prevBtn = ref<any>(null)
const nextBtn = ref<any>(null)

Object.assign(styleExposed, { getTabProp, d_activeIndex })

const tabs = computed(() => {
  return slots.default!().reduce((tabs: any[], child: any) => {
    if (isTabPanel(child)) {
      tabs.push(child)
    }
    else if (child.children && child.children instanceof Array) {
      child.children.forEach((nestedChild: any) => {
        if (isTabPanel(nestedChild)) {
          tabs.push(nestedChild)
        }
      })
    }

    return tabs
  }, [])
})
const prevButtonAriaLabel = computed(() => {
  // `$primevue` channel: the facade bridges the test-env mocks
  // (globalProperties in prod, VTU global.mocks via the instance.proxy
  // fallback in tests) — same as the original's `this.$primevue`.
  return base.hostInstance.$primevue.config.locale.aria ? base.hostInstance.$primevue.config.locale.aria.previous : undefined
})
const nextButtonAriaLabel = computed(() => {
  return base.hostInstance.$primevue.config.locale.aria ? base.hostInstance.$primevue.config.locale.aria.next : undefined
})

watch(() => props.activeIndex, (newValue) => {
  d_activeIndex.value = newValue

  scrollInView({ index: newValue })
})

onMounted(() => {
  console.warn('Deprecated since v4. Use Tabs component instead.')

  updateInkBar()
  props.scrollable && updateButtonState()
})

onUpdated(() => {
  updateInkBar()
  props.scrollable && updateButtonState()
})

function isTabPanel(child: any) {
  return child.type.name === 'TabPanel'
}

function isTabActive(index: number) {
  return d_activeIndex.value === index
}

function getTabProp(tab: any, name: string) {
  return tab.props ? tab.props[name] : undefined
}

function getKey(tab: any, index: number) {
  return getTabProp(tab, 'header') || index
}

function getTabHeaderActionId(index: number) {
  return `${$id.value}_${index}_header_action`
}

function getTabContentId(index: number) {
  return `${$id.value}_${index}_content`
}

function getTabPT(tab: any, key: string, index: number) {
  const count = tabs.value.length
  const tabMetaData = {
    props: tab.props,
    parent: {
      instance: base.hostInstance,
      props,
      state: base.hostInstance.$data,
    },
    context: {
      index,
      count,
      first: index === 0,
      last: index === count - 1,
      active: isTabActive(index),
    },
  }

  return mergeProps(base.ptm(`tabpanel.${key}`, { tabpanel: tabMetaData }), base.ptm(`tabpanel.${key}`, tabMetaData), base.ptmo(getTabProp(tab, 'pt'), key, tabMetaData))
}

function onScroll(event: any) {
  props.scrollable && updateButtonState()

  event.preventDefault()
}

function onPrevButtonClick() {
  const contentEl = content.value
  const width = getWidth(contentEl)
  const pos = contentEl.scrollLeft - width

  contentEl.scrollLeft = pos <= 0
    ? 0
    : pos
}

function onNextButtonClick() {
  const contentEl = content.value
  const width = getWidth(contentEl) - getVisibleButtonWidths()
  const pos = contentEl.scrollLeft + width
  const lastPos = contentEl.scrollWidth - width

  contentEl.scrollLeft = pos >= lastPos
    ? lastPos
    : pos
}

function onTabClick(event: any, tab: any, index: number) {
  changeActiveIndex(event, tab, index)
  emit('tab-click', { originalEvent: event, index })
}

function onTabKeyDown(event: any, tab: any, index: number) {
  switch (event.code) {
    case 'ArrowLeft':
      onTabArrowLeftKey(event)
      break

    case 'ArrowRight':
      onTabArrowRightKey(event)
      break

    case 'Home':
      onTabHomeKey(event)
      break

    case 'End':
      onTabEndKey(event)
      break

    case 'PageDown':
      onPageDownKey(event)
      break

    case 'PageUp':
      onPageUpKey(event)
      break

    case 'Enter':
    case 'NumpadEnter':
    case 'Space':
      onTabEnterKey(event, tab, index)
      break

    default:
      break
  }
}

function onTabArrowRightKey(event: any) {
  const nextHeaderAction = findNextHeaderAction(event.target.parentElement)

  nextHeaderAction
    ? changeFocusedTab(event, nextHeaderAction)
    : onTabHomeKey(event)
  event.preventDefault()
}

function onTabArrowLeftKey(event: any) {
  const prevHeaderAction = findPrevHeaderAction(event.target.parentElement)

  prevHeaderAction
    ? changeFocusedTab(event, prevHeaderAction)
    : onTabEndKey(event)
  event.preventDefault()
}

function onTabHomeKey(event: any) {
  const firstHeaderAction = findFirstHeaderAction()

  changeFocusedTab(event, firstHeaderAction)
  event.preventDefault()
}

function onTabEndKey(event: any) {
  const lastHeaderAction = findLastHeaderAction()

  changeFocusedTab(event, lastHeaderAction)
  event.preventDefault()
}

function onPageDownKey(event: any) {
  scrollInView({ index: nav.value.children.length - 2 })
  event.preventDefault()
}

function onPageUpKey(event: any) {
  scrollInView({ index: 0 })
  event.preventDefault()
}

function onTabEnterKey(event: any, tab: any, index: number) {
  changeActiveIndex(event, tab, index)

  event.preventDefault()
}

function findNextHeaderAction(tabElement: any, selfCheck = false): any {
  const headerElement = selfCheck ? tabElement : tabElement.nextElementSibling

  return headerElement
    ? getAttribute(headerElement, 'data-p-disabled') || getAttribute(headerElement, 'data-pc-section') === 'inkbar'
      ? findNextHeaderAction(headerElement)
      : findSingle(headerElement, '[data-pc-section="headeraction"]')
    : null
}

function findPrevHeaderAction(tabElement: any, selfCheck = false): any {
  const headerElement = selfCheck ? tabElement : tabElement.previousElementSibling

  return headerElement
    ? getAttribute(headerElement, 'data-p-disabled') || getAttribute(headerElement, 'data-pc-section') === 'inkbar'
      ? findPrevHeaderAction(headerElement)
      : findSingle(headerElement, '[data-pc-section="headeraction"]')
    : null
}

function findFirstHeaderAction() {
  return findNextHeaderAction(nav.value.firstElementChild, true)
}

function findLastHeaderAction() {
  return findPrevHeaderAction(nav.value.lastElementChild, true)
}

function changeActiveIndex(event: any, tab: any, index: number) {
  if (!getTabProp(tab, 'disabled') && d_activeIndex.value !== index) {
    d_activeIndex.value = index

    emit('update:activeIndex', index)
    emit('tab-change', { originalEvent: event, index })

    scrollInView({ index })
  }
}

function changeFocusedTab(event: any, element: any) {
  if (element) {
    focus(element)
    scrollInView({ element })

    if (props.selectOnFocus) {
      const index = parseInt(element.parentElement.dataset.pcIndex, 10)
      const tab = tabs.value[index]

      changeActiveIndex(event, tab, index)
    }
  }
}

function scrollInView({ element, index = -1 }: { element?: any, index?: number }) {
  const currentElement = element || nav.value.children[index]

  if (currentElement) {
    currentElement.scrollIntoView && currentElement.scrollIntoView({ block: 'nearest' })
  }
}

function updateInkBar() {
  const tabHeader = nav.value.children[d_activeIndex.value]

  inkbar.value.style.width = `${getWidth(tabHeader)}px`
  inkbar.value.style.left = `${(getOffset(tabHeader).left as number) - (getOffset(nav.value).left as number)}px`
}

function updateButtonState() {
  const contentEl = content.value
  const { scrollLeft, scrollWidth } = contentEl
  const width = getWidth(contentEl)

  isPrevButtonDisabled.value = scrollLeft === 0
  isNextButtonDisabled.value = parseInt(scrollLeft) === scrollWidth - width
}

function getVisibleButtonWidths() {
  return [prevBtn.value, nextBtn.value].reduce((acc: number, el: any) => (el
    ? acc + getWidth(el)
    : acc), 0)
}
</script>

<template>
  <div :class="base.cx('root')" role="tablist" v-bind="base.ptmi('root')">
    <div :class="base.cx('navContainer')" v-bind="base.ptm('navContainer')">
      <button
        v-if="scrollable && !isPrevButtonDisabled"
        ref="prevBtn"
        v-ripple
        type="button"
        :class="base.cx('prevButton')"
        :tabindex="tabindex"
        :aria-label="prevButtonAriaLabel"
        v-bind="{ ...prevButtonProps, ...base.ptm('prevButton') }"
        data-pc-group-section="navbutton"
        @click="onPrevButtonClick"
      >
        <slot name="previcon">
          <component :is="prevIcon ? 'span' : ChevronLeftIcon" aria-hidden="true" :class="prevIcon" v-bind="base.ptm('prevIcon')" />
        </slot>
      </button>
      <div ref="content" :class="base.cx('navContent')" v-bind="base.ptm('navContent')" @scroll="onScroll">
        <ul ref="nav" :class="base.cx('nav')" v-bind="base.ptm('nav')">
          <li
            v-for="(tab, index) of tabs"
            :key="getKey(tab, index)"
            :style="getTabProp(tab, 'headerStyle')"
            :class="base.cx('tab.header', { tab, index })"
            role="presentation"
            v-bind="{ ...getTabProp(tab, 'headerProps'), ...getTabPT(tab, 'root', index), ...getTabPT(tab, 'header', index) }"
            data-pc-name="tabpanel"
            :data-p-active="d_activeIndex === index"
            :data-p-disabled="getTabProp(tab, 'disabled')"
            :data-pc-index="index"
          >
            <a
              :id="getTabHeaderActionId(index)"
              v-ripple
              :class="base.cx('tab.headerAction')"
              :tabindex="getTabProp(tab, 'disabled') || !isTabActive(index) ? -1 : tabindex"
              role="tab"
              :aria-disabled="getTabProp(tab, 'disabled')"
              :aria-selected="isTabActive(index)"
              :aria-controls="getTabContentId(index)"
              v-bind="{ ...getTabProp(tab, 'headerActionProps'), ...getTabPT(tab, 'headerAction', index) }"
              @click="onTabClick($event, tab, index)"
              @keydown="onTabKeyDown($event, tab, index)"
            >
              <span v-if="tab.props && tab.props.header" :class="base.cx('tab.headerTitle')" v-bind="getTabPT(tab, 'headerTitle', index)">{{ tab.props.header }}</span>
              <component :is="tab.children.header" v-if="tab.children && tab.children.header" />
            </a>
          </li>
          <li ref="inkbar" :class="base.cx('inkbar')" role="presentation" aria-hidden="true" v-bind="base.ptm('inkbar')" />
        </ul>
      </div>
      <button
        v-if="scrollable && !isNextButtonDisabled"
        ref="nextBtn"
        v-ripple
        type="button"
        :class="base.cx('nextButton')"
        :tabindex="tabindex"
        :aria-label="nextButtonAriaLabel"
        v-bind="{ ...nextButtonProps, ...base.ptm('nextButton') }"
        data-pc-group-section="navbutton"
        @click="onNextButtonClick"
      >
        <slot name="nexticon">
          <component :is="nextIcon ? 'span' : ChevronRightIcon" aria-hidden="true" :class="nextIcon" v-bind="base.ptm('nextIcon')" />
        </slot>
      </button>
    </div>
    <div :class="base.cx('panelContainer')" v-bind="base.ptm('panelContainer')">
      <template v-for="(tab, index) of tabs" :key="getKey(tab, index)">
        <div
          v-if="lazy ? isTabActive(index) : true"
          v-show="lazy ? true : isTabActive(index)"
          :id="getTabContentId(index)"
          :style="getTabProp(tab, 'contentStyle')"
          :class="base.cx('tab.content', { tab })"
          role="tabpanel"
          :aria-labelledby="getTabHeaderActionId(index)"
          v-bind="{ ...getTabProp(tab, 'contentProps'), ...getTabPT(tab, 'root', index), ...getTabPT(tab, 'content', index) }"
          data-pc-name="tabpanel"
          :data-pc-index="index"
          :data-p-active="d_activeIndex === index"
        >
          <component :is="tab" />
        </div>
      </template>
    </div>
  </div>
</template>
