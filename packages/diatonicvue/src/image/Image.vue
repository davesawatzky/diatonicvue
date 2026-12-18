<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import EyeIcon from '@diatonicvue/icons/eye'
import RefreshIcon from '@diatonicvue/icons/refresh'
import SearchMinusIcon from '@diatonicvue/icons/searchminus'
import SearchPlusIcon from '@diatonicvue/icons/searchplus'
import TimesIcon from '@diatonicvue/icons/times'
import UndoIcon from '@diatonicvue/icons/undo'
import { addClass, focus as focusUtility, isAttributeEquals } from '@primeuix/utils/dom'
import { ZIndex } from '@primeuix/utils/zindex'
import vFocustrap from 'diatonicvue/focustrap'
import ImageStyle from 'diatonicvue/image/style'
import Portal from 'diatonicvue/portal'
import { blockBodyScroll, unblockBodyScroll } from 'diatonicvue/utils'
import { computed, onBeforeUnmount, provide, ref } from 'vue'

defineOptions({
  name: 'Image',
  inheritAttrs: false,
})

// Props verbatim from BaseImage.vue (<script setup> has no props
// inheritance); the `type: null` shorthands are untyped-prop mirrors
// (normalizePropsOptions turns them into `{}` — Batch 1 rule).
const props = defineProps({
  ...baseComponentProps,
  preview: {
    type: Boolean,
    default: false,
  },
  class: {
    type: null,
    default: null,
  },
  style: {
    type: null,
    default: null,
  },
  imageStyle: {
    type: null,
    default: null,
  },
  imageClass: {
    type: null,
    default: null,
  },
  previewButtonProps: {
    type: null,
    default: null,
  },
  indicatorIcon: {
    type: String,
    default: undefined,
  },
  previewIcon: {
    type: String,
    default: undefined,
  },
  zoomInDisabled: {
    type: Boolean,
    default: false,
  },
  zoomOutDisabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['show', 'hide', 'error'])

// The original's `mask: null` root custom option — a non-reactive instance
// property; the per-instance `let` mirrors it (BlockUI precedent). Assigned
// by the `maskRef` function ref.
let mask: HTMLElement | null = null

// The original's beforeUnmount reads `this.container` — a property defined
// NOWHERE on Image/BaseImage/BaseComponent (vestigial; the mask element is
// tracked by `maskRef`) → always undefined → `ZIndex.clear(undefined)` is a
// no-op (clear guards `e &&`). Mirrored as an unassigned closure let so the
// read stays literal.
let container: HTMLElement | null

// The original reads/writes `this.previewClick` — an UNDECLARED instance
// property (not in data()); non-reactive, starts undefined. Closure let.
let previewClick: boolean | undefined

// Mirrors the original's `data()`.
const maskVisible = ref(false)
const previewVisible = ref(false)
const rotate = ref(0)
const scale = ref(1)

// Template ref for the original's `this.$refs.previewButton` (Escape focus).
const previewButton = ref<HTMLElement | null>(null)

// Style-read members (ImageStyle reads instance.isZoomOutDisabled /
// instance.isZoomInDisabled) — declared BEFORE useBaseComponent (TDZ,
// ProgressBar precedent) and wired through `exposed`.
const isZoomInDisabled = computed(() => props.zoomInDisabled || scale.value >= 1.5)
const isZoomOutDisabled = computed(() => props.zoomOutDisabled || scale.value <= 0.5)

// Dead computed mirrored 1:1 (InlineMessage precedent): nothing reads
// rotateClass — not the template, not ImageStyle, not the empty ImageMethods
// d.ts surface. Kept for parity.
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
const rotateClass = computed(() => `p-image-preview-rotate-${rotate.value}`)

const imagePreviewStyle = computed(() => {
  return { transform: `rotate(${rotate.value}deg) scale(${scale.value})` }
})

const base = useBaseComponent(props, {
  style: ImageStyle,
  exposed: { isZoomInDisabled, isZoomOutDisabled },
})

const containerClass = computed(() => {
  return [
    base.cx('root'),
    props.class,
  ]
})

const rightAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.rotateRight : undefined)

const leftAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.rotateLeft : undefined)

const zoomInAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.zoomIn : undefined)

const zoomOutAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.zoomOut : undefined)

const zoomImageAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.zoomImage : undefined)

const closeAriaLabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.close : undefined)

function maskRef(el: Element | ComponentPublicInstance | null) {
  // :ref on a <div> — an element at runtime, never a component instance
  mask = el as HTMLElement | null
}

// Dead method mirrored 1:1: the original assigns `this.toolbarRef = el` (the
// method replacing itself) and NO template ref binds to it — never called.
// Kept for surface parity with the self-assignment quirk intact.
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
function toolbarRef(el: Element | ComponentPublicInstance | null) {
  // @ts-expect-error self-assignment of the function binding is the original's quirk (dead code, never called; see NB above).
  toolbarRef = el
}

function onImageClick() {
  if (props.preview) {
    blockBodyScroll()
    maskVisible.value = true
    setTimeout(() => {
      previewVisible.value = true
    }, 25)
  }
}

function onPreviewImageClick() {
  previewClick = true
}

function onMaskClick(event: MouseEvent) {
  const target = event.target as Element
  const isBarActionsClicked = isAttributeEquals(target, 'data-pc-section-group', 'action') || target.closest('[data-pc-section-group="action"]')

  if (!previewClick && !isBarActionsClicked) {
    previewVisible.value = false
    rotate.value = 0
    scale.value = 1
  }

  previewClick = false
}

function onMaskKeydown(event: KeyboardEvent) {
  switch (event.code) {
    case 'Escape':
      hidePreview()
      setTimeout(() => {
        focusUtility(previewButton.value!)
      }, 200)
      event.preventDefault()

      break

    default:
      break
  }
}

function onError() {
  emit('error')
}

function rotateRight() {
  rotate.value += 90
  previewClick = true
}

function rotateLeft() {
  rotate.value -= 90
  previewClick = true
}

function zoomIn() {
  scale.value = scale.value + 0.1
  previewClick = true
}

function zoomOut() {
  scale.value = scale.value - 0.1
  previewClick = true
}

function onBeforeEnter() {
  ZIndex.set('modal', mask!, base.hostInstance.$diatonicvue.config.zIndex.modal)
}

function onEnter() {
  focus()
  emit('show')
}

function onBeforeLeave() {
  !base.isUnstyled.value && addClass(mask!, 'p-overlay-mask-leave-active')
}

function onLeave() {
  unblockBodyScroll()
  emit('hide')
}

function onAfterLeave(el: Element) {
  ZIndex.clear(el as HTMLElement)
  maskVisible.value = false
}

// NB: the imported DOM `focus` utility is aliased to `focusUtility` — the
// original's `focus()` METHOD keeps its name (onEnter calls it); the two
// lived in different namespaces (module vs `this`) in the Options API.
function focus() {
  const focusTarget = mask!.querySelector<HTMLElement>('[autofocus]')

  if (focusTarget) {
    focusTarget.focus()
  }
}

function hidePreview() {
  previewVisible.value = false
  rotate.value = 0
  scale.value = 1
  unblockBodyScroll()
}

onBeforeUnmount(() => {
  if (mask) {
    ZIndex.clear(container!)
  }
})

// Provide $pcImage and $parentInstance (mirroring BaseImage's provide
// topology)
provide('$pcImage', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <span :class="containerClass" :style="style" v-bind="base.ptmi('root')">
    <slot name="image" :errorCallback="onError">
      <img :style="imageStyle" :class="imageClass" v-bind="{ ...$attrs, ...base.ptm('image') }" @error="onError">
    </slot>
    <button
      v-if="preview" ref="previewButton" :aria-label="zoomImageAriaLabel" type="button" :class="base.cx('previewMask')" v-bind="{ ...previewButtonProps, ...base.ptm('previewMask') }"
      @click="onImageClick"
    >
      <!-- TODO: indicator* deprecated since v4.0 -->
      <!-- NB: 'EyeIcon' was registered in the original's components and used
           as a string in :is — passed as the setup binding (Accordion
           precedent); renders the identical component. -->
      <slot :name="$slots.previewicon ? 'previewicon' : 'indicatoricon'">
        <component :is="previewIcon || indicatorIcon ? 'i' : EyeIcon" :class="[base.cx('previewIcon'), previewIcon]" v-bind="base.ptm('previewIcon')" />
      </slot>
    </button>
    <Portal>
      <div v-if="maskVisible" :ref="maskRef" v-focustrap role="dialog" :class="base.cx('mask')" :aria-modal="maskVisible" v-bind="base.ptm('mask')" @click="onMaskClick" @keydown="onMaskKeydown">
        <div :class="base.cx('toolbar')" v-bind="base.ptm('toolbar')">
          <button :class="base.cx('rotateRightButton')" type="button" :aria-label="rightAriaLabel" v-bind="base.ptm('rotateRightButton')" data-pc-group-section="action" @click="rotateRight">
            <slot name="refresh">
              <RefreshIcon v-bind="base.ptm('rotateRightIcon')" />
            </slot>
          </button>

          <button :class="base.cx('rotateLeftButton')" type="button" :aria-label="leftAriaLabel" v-bind="base.ptm('rotateLeftButton')" data-pc-group-section="action" @click="rotateLeft">
            <slot name="undo">
              <UndoIcon v-bind="base.ptm('rotateLeftIcon')" />
            </slot>
          </button>

          <button
            :class="base.cx('zoomOutButton')" type="button" :disabled="isZoomOutDisabled" :aria-label="zoomOutAriaLabel" v-bind="base.ptm('zoomOutButton')" data-pc-group-section="action"
            @click="zoomOut"
          >
            <slot name="zoomout">
              <SearchMinusIcon v-bind="base.ptm('zoomOutIcon')" />
            </slot>
          </button>

          <button
            :class="base.cx('zoomInButton')" type="button" :disabled="isZoomInDisabled" :aria-label="zoomInAriaLabel" v-bind="base.ptm('zoomInButton')" data-pc-group-section="action"
            @click="zoomIn"
          >
            <slot name="zoomin">
              <SearchPlusIcon v-bind="base.ptm('zoomInIcon')" />
            </slot>
          </button>

          <button :class="base.cx('closeButton')" type="button" :aria-label="closeAriaLabel" autofocus v-bind="base.ptm('closeButton')" data-pc-group-section="action" @click="hidePreview">
            <slot name="close">
              <TimesIcon v-bind="base.ptm('closeIcon')" />
            </slot>
          </button>
        </div>
        <transition
          name="p-image-original" v-bind="base.ptm('transition')" @before-enter="onBeforeEnter" @enter="onEnter" @leave="onLeave" @before-leave="onBeforeLeave"
          @after-leave="onAfterLeave"
        >
          <div v-if="previewVisible" v-bind="base.ptm('originalContainer')">
            <!-- TODO: preview deprecated since v4.0 -->
            <slot :name="$slots.original ? 'original' : 'preview'" :class="base.cx('original')" :style="imagePreviewStyle" :previewCallback="onPreviewImageClick">
              <img :src="$attrs.src" :class="base.cx('original')" :style="imagePreviewStyle" v-bind="base.ptm('original')" @click="onPreviewImageClick">
            </slot>
          </div>
        </transition>
      </div>
    </Portal>
  </span>
</template>
