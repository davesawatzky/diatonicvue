<script setup lang="ts">
import type { HintedString } from '@diatonicvue/core'
import type { MenuItem, MenuItemCommandEvent } from 'diatonicvue/menuitem'
import type { ComponentPublicInstance, PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { ConnectedOverlayScrollHandler } from '@diatonicvue/core/utils'
import { cn } from 'diatonicuix/utils'
import { absolutePosition, addStyle, find, findSingle, focus, getOuterWidth, isTouchDevice } from 'diatonicuix/utils/dom'
import { ZIndex } from 'diatonicuix/utils/zindex'
import MenuStyle from 'diatonicvue/menu/style'
import OverlayEventBus from 'diatonicvue/overlayeventbus'
import Portal from 'diatonicvue/portal'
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
    type: Array as PropType<MenuItem[]>,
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

// Ref-channel + d.ts surface (Menu.d.ts MenuMethods): template refs see
// `toggle`/`show`/`hide` — consumers drive the popup externally (showcase
// popup docs; Menu.spec `wrapper.vm.toggle({})`). Function declarations
// hoist — referenced here regardless of textual position.
const exposed: Record<string, unknown> = {
  toggle,
  show,
  hide,
}

const base = useBaseComponent(props, {
  style: MenuStyle,
  exposed,
})

// Provide $pcMenu and $parentInstance (mirroring BaseMenu's provide topology)
provide('$pcMenu', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { $id } = base

// Mirrors the original's `data()` state.
const overlayVisible = ref(false)
const focused = ref(false)
// number: the -1 sentinel/reset; string: every real assignment is a DOM id
// (Menuitem's `:id` binding and getAttribute('id') are both strings).
const focusedOptionIndex = ref<number | string>(-1)
// Kept for API parity — declared in Menu.d.ts but never read or written by
// the component itself (dead state in the original).
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
const selectedOptionIndex = ref(-1)

// Non-reactive instance fields from the original's custom options
let target: HTMLElement | null = null
let outsideClickListener: ((event: Event) => void) | null = null
let scrollHandler: ConnectedOverlayScrollHandler | null = null
let resizeListener: (() => void) | null = null
let container: HTMLElement | null = null
let list: HTMLElement | null = null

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

function itemClick(event: MenuItemCommandEvent) {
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

function itemMouseMove(event: MenuItemCommandEvent) {
  if (focused.value) {
    focusedOptionIndex.value = event.id
  }
}

function onListFocus(event: FocusEvent) {
  focused.value = true
  !props.popup && changeFocusedOptionIndex(0)

  emit('focus', event)
}

function onListBlur(event: FocusEvent) {
  focused.value = false
  focusedOptionIndex.value = -1
  emit('blur', event)
}

function onListKeyDown(event: KeyboardEvent) {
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
        focus(target!)
        hide()
      }

    case 'Tab':
      overlayVisible.value && hide()
      break

    default:
      break
  }
}

function onArrowDownKey(event: KeyboardEvent) {
  const optionIndex = findNextOptionIndex(focusedOptionIndex.value)

  changeFocusedOptionIndex(optionIndex)
  event.preventDefault()
}

function onArrowUpKey(event: KeyboardEvent) {
  if (event.altKey && props.popup) {
    focus(target!)
    hide()
    event.preventDefault()
  }
  else {
    const optionIndex = findPrevOptionIndex(focusedOptionIndex.value)

    changeFocusedOptionIndex(optionIndex)
    event.preventDefault()
  }
}

function onHomeKey(event: KeyboardEvent) {
  changeFocusedOptionIndex(0)
  event.preventDefault()
}

function onEndKey(event: KeyboardEvent) {
  changeFocusedOptionIndex(find(container!, 'li[data-pc-section="item"][data-p-disabled="false"]').length - 1)
  event.preventDefault()
}

function onEnterKey(event: KeyboardEvent) {
  const element = findSingle(list!, `li[id="${`${focusedOptionIndex.value}`}"]`) as HTMLElement
  const anchorElement = element && (findSingle(element, 'a[data-pc-section="itemlink"]') as HTMLElement)

  props.popup && focus(target!)
  anchorElement
    ? anchorElement.click()
    : element && element.click()

  event.preventDefault()
}

function onSpaceKey(event: KeyboardEvent) {
  onEnterKey(event)
}

function findNextOptionIndex(index: number | string) {
  const links = find(container!, 'li[data-pc-section="item"][data-p-disabled="false"]')
  const matchedOptionIndex = [...links].findIndex(link => link.id === index)

  return matchedOptionIndex > -1
    ? matchedOptionIndex + 1
    : 0
}

function findPrevOptionIndex(index: number | string) {
  const links = find(container!, 'li[data-pc-section="item"][data-p-disabled="false"]')
  const matchedOptionIndex = [...links].findIndex(link => link.id === index)

  return matchedOptionIndex > -1
    ? matchedOptionIndex - 1
    : 0
}

function changeFocusedOptionIndex(index: number) {
  const links = find(container!, 'li[data-pc-section="item"][data-p-disabled="false"]')
  const order = index >= links.length
    ? links.length - 1
    : index < 0
      ? 0
      : index

  order > -1 && (focusedOptionIndex.value = links[order].getAttribute('id') as string)
}

// Not bound in this component's template — driven through the ref channel
// above (Menu.d.ts MenuMethods).
function toggle(event: Event, targetEl?: HTMLElement) {
  if (overlayVisible.value)
    hide()
  else show(event, targetEl)
}

function show(event: Event, targetEl?: HTMLElement) {
  overlayVisible.value = true
  // `event.currentTarget` is only read when no explicit element is passed
  // (programmatic callers pass an element); the anchor that triggered the
  // popup is always an element at runtime.
  target = targetEl ?? (event.currentTarget as HTMLElement)
}

function hide() {
  overlayVisible.value = false
  target = null
}

function onEnter(el: Element) {
  addStyle(el as HTMLElement, { position: 'absolute', top: '0' })
  alignOverlay()
  bindOutsideClickListener()
  bindResizeListener()
  bindScrollListener()

  if (props.autoZIndex) {
    // `$diatonicvue` channel: the facade bridges the test-env mocks (globalProperties
    // in prod, `global.mocks` in tests) — same as the original's `this.$diatonicvue`.
    ZIndex.set('menu', el as HTMLElement, props.baseZIndex || base.hostInstance.$diatonicvue.config.zIndex.menu)
  }

  if (props.popup) {
    // Enter hook runs after the overlay is mounted — the list ref is set.
    focus(list!)
  }

  emit('show')
}

function onLeave() {
  unbindOutsideClickListener()
  unbindResizeListener()
  unbindScrollListener()
  emit('hide')
}

function onAfterLeave(el: Element) {
  if (props.autoZIndex) {
    ZIndex.clear(el as HTMLElement)
  }
}

function alignOverlay() {
  // Called from the enter hook — container is mounted; popup mode always
  // has a target (show() set it before the overlay rendered).
  absolutePosition(container!, target!)
  const targetWidth = getOuterWidth(target)

  if (targetWidth > getOuterWidth(container)) {
    container!.style.minWidth = `${getOuterWidth(target)}px`
  }
}

function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: Event) => {
      // click targets are always nodes at runtime
      const clicked = event.target as Node | null
      const isOutsideContainer = container && !container.contains(clicked)
      const isOutsideTarget = !(target && (target === clicked || target.contains(clicked)))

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

function visible(item: MenuItem) {
  return typeof item.visible === 'function'
    ? item.visible()
    : item.visible !== false
}

function disabled(item: MenuItem) {
  return typeof item.disabled === 'function'
    ? item.disabled()
    : item.disabled
}

function label(item: MenuItem) {
  return typeof item.label === 'function'
    ? item.label()
    : item.label
}

function onOverlayClick(event: MouseEvent) {
  OverlayEventBus.emit('overlay-click', {
    originalEvent: event,
    target,
  })
}

function containerRef(el: Element | ComponentPublicInstance | null) {
  // :ref on a <div> — an element at runtime, never a component instance
  container = el as HTMLElement | null
}

function listRef(el: Element | ComponentPublicInstance | null) {
  // :ref on a <ul> — an element at runtime, never a component instance
  list = el as HTMLElement | null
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
              <template v-for="(child, j) of item.items" :key="`${String(child.label) + i}_${j}`">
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
