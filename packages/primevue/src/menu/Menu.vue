<script setup lang="ts">
import type { HintedString } from '@primevue/core'
import type { PropType } from 'vue'
import { cn } from '@primeuix/utils'
import { absolutePosition, addStyle, find, findSingle, focus, getOuterWidth, isTouchDevice } from '@primeuix/utils/dom'
import { ZIndex } from '@primeuix/utils/zindex'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import { ConnectedOverlayScrollHandler } from '@primevue/core/utils'
import MenuStyle from 'primevue/menu/style'
import OverlayEventBus from 'primevue/overlayeventbus'
import Portal from 'primevue/portal'
import { computed, onBeforeUnmount, onMounted, provide, ref } from 'vue'
import Menuitem from './Menuitem.vue'

defineOptions({
  name: 'Menu',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseMenu.vue props (verbatim — <script setup> has no props inheritance)
  popup: {
    type: Boolean,
    default: false,
  },
  model: {
    type: Array as PropType<any[]>,
    default: null,
  },
  appendTo: {
    type: [String, Object] as PropType<HintedString<'body' | 'self'> | HTMLElement>,
    default: 'body',
  },
  autoZIndex: {
    type: Boolean,
    default: true,
  },
  baseZIndex: {
    type: Number,
    default: 0,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
  ariaLabelledby: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['show', 'hide', 'focus', 'blur'])

const base = useBaseComponent(props, { style: MenuStyle })

// Provide $pcMenu and $parentInstance (mirroring BaseMenu's provide topology)
provide('$pcMenu', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { $id } = base

// Mirrors the original's `data()` state.
const overlayVisible = ref(false)
const focused = ref(false)
const focusedOptionIndex = ref<any>(-1)
// Kept for API parity — declared in Menu.d.ts but never read or written by
// the component itself (dead state in the original).
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
const selectedOptionIndex = ref(-1)

// Non-reactive instance fields from the original's custom options
let target: any = null
let outsideClickListener: any = null
let scrollHandler: any = null
let resizeListener: any = null
let container: any = null
let list: any = null

const focusedOptionId = computed(() => {
  return focusedOptionIndex.value !== -1
    ? focusedOptionIndex.value
    : null
})
const dataP = computed(() => {
  return cn({
    popup: props.popup,
  })
})

onMounted(() => {
  if (!props.popup) {
    bindResizeListener()
    bindOutsideClickListener()
  }
})

onBeforeUnmount(() => {
  unbindResizeListener()
  unbindOutsideClickListener()

  if (scrollHandler) {
    scrollHandler.destroy()
    scrollHandler = null
  }

  target = null

  if (container && props.autoZIndex) {
    ZIndex.clear(container)
  }

  container = null
})

function itemClick(event: any) {
  const item = event.item

  if (disabled(item)) {
    return
  }

  if (item.command) {
    item.command(event)
  }

  if (overlayVisible.value)
    hide()

  if (!props.popup && focusedOptionIndex.value !== event.id) {
    focusedOptionIndex.value = event.id
  }
}

function itemMouseMove(event: any) {
  if (focused.value) {
    focusedOptionIndex.value = event.id
  }
}

function onListFocus(event: any) {
  focused.value = true
  !props.popup && changeFocusedOptionIndex(0)

  emit('focus', event)
}

function onListBlur(event: any) {
  focused.value = false
  focusedOptionIndex.value = -1
  emit('blur', event)
}

function onListKeyDown(event: any) {
  switch (event.code) {
    case 'ArrowDown':
      onArrowDownKey(event)
      break

    case 'ArrowUp':
      onArrowUpKey(event)
      break

    case 'Home':
      onHomeKey(event)
      break

    case 'End':
      onEndKey(event)
      break

    case 'Enter':
    case 'NumpadEnter':
      onEnterKey(event)
      break

    case 'Space':
      onSpaceKey(event)
      break

    case 'Escape':
      if (props.popup) {
        focus(target)
        hide()
      }

    case 'Tab':
      overlayVisible.value && hide()
      break

    default:
      break
  }
}

function onArrowDownKey(event: any) {
  const optionIndex = findNextOptionIndex(focusedOptionIndex.value)

  changeFocusedOptionIndex(optionIndex)
  event.preventDefault()
}

function onArrowUpKey(event: any) {
  if (event.altKey && props.popup) {
    focus(target)
    hide()
    event.preventDefault()
  }
  else {
    const optionIndex = findPrevOptionIndex(focusedOptionIndex.value)

    changeFocusedOptionIndex(optionIndex)
    event.preventDefault()
  }
}

function onHomeKey(event: any) {
  changeFocusedOptionIndex(0)
  event.preventDefault()
}

function onEndKey(event: any) {
  changeFocusedOptionIndex(find(container, 'li[data-pc-section="item"][data-p-disabled="false"]').length - 1)
  event.preventDefault()
}

function onEnterKey(event: any) {
  const element = findSingle(list, `li[id="${`${focusedOptionIndex.value}`}"]`) as HTMLElement
  const anchorElement = element && (findSingle(element, 'a[data-pc-section="itemlink"]') as HTMLElement)

  props.popup && focus(target)
  anchorElement
    ? anchorElement.click()
    : element && element.click()

  event.preventDefault()
}

function onSpaceKey(event: any) {
  onEnterKey(event)
}

function findNextOptionIndex(index: any) {
  const links = find(container, 'li[data-pc-section="item"][data-p-disabled="false"]')
  const matchedOptionIndex = [...links].findIndex(link => link.id === index)

  return matchedOptionIndex > -1
    ? matchedOptionIndex + 1
    : 0
}

function findPrevOptionIndex(index: any) {
  const links = find(container, 'li[data-pc-section="item"][data-p-disabled="false"]')
  const matchedOptionIndex = [...links].findIndex(link => link.id === index)

  return matchedOptionIndex > -1
    ? matchedOptionIndex - 1
    : 0
}

function changeFocusedOptionIndex(index: number) {
  const links = find(container, 'li[data-pc-section="item"][data-p-disabled="false"]')
  const order = index >= links.length
    ? links.length - 1
    : index < 0
      ? 0
      : index

  order > -1 && (focusedOptionIndex.value = links[order].getAttribute('id'))
}

// Public popup API kept for parity — not bound in this component's template;
// consumers drive it externally (Menu.spec's `wrapper.vm.toggle({})`).
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
function toggle(event: any, targetEl?: any) {
  if (overlayVisible.value)
    hide()
  else show(event, targetEl)
}

function show(event: any, targetEl?: any) {
  overlayVisible.value = true
  target = targetEl ?? event.currentTarget
}

function hide() {
  overlayVisible.value = false
  target = null
}

function onEnter(el: any) {
  addStyle(el, { position: 'absolute', top: '0' })
  alignOverlay()
  bindOutsideClickListener()
  bindResizeListener()
  bindScrollListener()

  if (props.autoZIndex) {
    // `$primevue` channel: the facade bridges the test-env mocks (globalProperties
    // in prod, `global.mocks` in tests) — same as the original's `this.$primevue`.
    ZIndex.set('menu', el, props.baseZIndex || base.hostInstance.$primevue.config.zIndex.menu)
  }

  if (props.popup) {
    focus(list)
  }

  emit('show')
}

function onLeave() {
  unbindOutsideClickListener()
  unbindResizeListener()
  unbindScrollListener()
  emit('hide')
}

function onAfterLeave(el: any) {
  if (props.autoZIndex) {
    ZIndex.clear(el)
  }
}

function alignOverlay() {
  absolutePosition(container, target)
  const targetWidth = getOuterWidth(target)

  if (targetWidth > getOuterWidth(container)) {
    container.style.minWidth = `${getOuterWidth(target)}px`
  }
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: any) => {
      const isOutsideContainer = container && !container.contains(event.target)
      const isOutsideTarget = !(target && (target === event.target || target.contains(event.target)))

      if (overlayVisible.value && isOutsideContainer && isOutsideTarget) {
        hide()
      }
      else if (!props.popup && isOutsideContainer && isOutsideTarget) {
        focusedOptionIndex.value = -1
      }
    }

    document.addEventListener('click', outsideClickListener, true)
  }
}

function unbindOutsideClickListener() {
  if (outsideClickListener) {
    document.removeEventListener('click', outsideClickListener, true)
    outsideClickListener = null
  }
}

function bindScrollListener() {
  if (!scrollHandler) {
    scrollHandler = new ConnectedOverlayScrollHandler(target, () => {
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

function visible(item: any) {
  return typeof item.visible === 'function'
    ? item.visible()
    : item.visible !== false
}

function disabled(item: any) {
  return typeof item.disabled === 'function'
    ? item.disabled()
    : item.disabled
}

function label(item: any) {
  return typeof item.label === 'function'
    ? item.label()
    : item.label
}

function onOverlayClick(event: any) {
  OverlayEventBus.emit('overlay-click', {
    originalEvent: event,
    target,
  })
}

function containerRef(el: any) {
  container = el
}

function listRef(el: any) {
  list = el
}
</script>

<template>
  <Portal :append-to="appendTo" :disabled="!popup">
    <transition name="p-anchored-overlay" v-bind="base.ptm('transition')" @enter="onEnter" @leave="onLeave" @after-leave="onAfterLeave">
      <div v-if="popup ? overlayVisible : true" :id="$id" :ref="containerRef" :class="base.cx('root')" :data-p="dataP" v-bind="base.ptmi('root')" @click="onOverlayClick">
        <div v-if="$slots.start" :class="base.cx('start')" v-bind="base.ptm('start')">
          <slot name="start" />
        </div>
        <ul
          :id="`${$id}_list`"
          :ref="listRef"
          :class="base.cx('list')"
          role="menu"
          :tabindex="tabindex"
          :aria-activedescendant="focused ? focusedOptionId : undefined"
          :aria-label="ariaLabel"
          :aria-labelledby="ariaLabelledby"
          v-bind="base.ptm('list')"
          @focus="onListFocus"
          @blur="onListBlur"
          @keydown="onListKeyDown"
        >
          <template v-for="(item, i) of model" :key="label(item) + i.toString()">
            <template v-if="item.items && visible(item) && !item.separator">
              <li v-if="item.items" :id="`${$id}_${i}`" :class="[base.cx('submenuLabel'), item.class]" role="none" v-bind="base.ptm('submenuLabel')">
                <!-- TODO: submenuheader deprecated since v4.0. Use submenulabel -->
                <slot :name="$slots.submenulabel ? 'submenulabel' : 'submenuheader'" :item="item">
                  {{ label(item) }}
                </slot>
              </li>
              <template v-for="(child, j) of item.items" :key="`${child.label + i}_${j}`">
                <Menuitem
                  v-if="visible(child) && !child.separator"
                  :id="`${$id}_${i}_${j}`"
                  :item="child"
                  :templates="$slots"
                  :focused-option-id="focusedOptionId"
                  :unstyled="unstyled"
                  :pt="pt"
                  @item-click="itemClick"
                  @item-mousemove="itemMouseMove"
                />
                <li v-else-if="visible(child) && child.separator" :key="`separator${i}${j}`" :class="[base.cx('separator'), item.class]" :style="child.style" role="separator" v-bind="base.ptm('separator')" />
              </template>
            </template>
            <li v-else-if="visible(item) && item.separator" :key="`separator${i.toString()}`" :class="[base.cx('separator'), item.class]" :style="item.style" role="separator" v-bind="base.ptm('separator')" />
            <Menuitem
              v-else
              :id="`${$id}_${i}`"
              :key="label(item) + i.toString()"
              :item="item"
              :index="i"
              :templates="$slots"
              :focused-option-id="focusedOptionId"
              :unstyled="unstyled"
              :pt="pt"
              @item-click="itemClick"
              @item-mousemove="itemMouseMove"
            />
          </template>
        </ul>
        <div v-if="$slots.end" :class="base.cx('end')" v-bind="base.ptm('end')">
          <slot name="end" />
        </div>
      </div>
    </transition>
  </Portal>
</template>
