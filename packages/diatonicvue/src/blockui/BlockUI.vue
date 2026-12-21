<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { addClass, createElement, hasCSSAnimation } from 'diatonicuix/utils/dom'
import { ZIndex } from 'diatonicuix/utils/zindex'
import BlockUIStyle from 'diatonicvue/blockui/style'
import { blockBodyScroll, unblockBodyScroll } from 'diatonicvue/utils'
import { onMounted, provide, ref, watch } from 'vue'

defineOptions({
  name: 'BlockUI',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  blocked: {
    type: Boolean,
    default: false,
  },
  fullScreen: {
    type: Boolean,
    default: false,
  },
  baseZIndex: {
    type: Number,
    default: 0,
  },
  autoZIndex: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['block', 'unblock'])

const container = ref<HTMLElement | null>(null)

const isBlocked = ref(false)

// Mirrors the original's custom `mask: null` component option: a per-instance
// mutable slot (the setup scope runs per instance).
let mask: HTMLElement | null = null

const base = useBaseComponent(props, {
  style: BlockUIStyle,
  // BlockUI.d.ts declares `isBlocked: boolean` as public instance state;
  // exposing the ref keeps it unwrapped through the facade/ref channel.
  exposed: { isBlocked },
})

// Provide $pcBlockUI and $parentInstance (mirroring BaseBlockUI's provide topology)
provide('$pcBlockUI', base.hostInstance)
provide('$parentInstance', base.hostInstance)

function block() {
  let styleClass = 'p-blockui-mask p-overlay-mask p-overlay-mask-enter-active'

  if (props.fullScreen) {
    styleClass += ' p-blockui-mask-document'

    mask = createElement('div', {
      'style': {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
      },
      'class': !base.isUnstyled.value && styleClass,
      'p-bind': base.ptm('mask'),
    })!

    document.body.appendChild(mask)
    blockBodyScroll()
    const activeEl = document.activeElement as HTMLElement
    activeEl?.blur()
  }
  else {
    mask = createElement('div', {
      'style': {
        position: 'absolute',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
      },
      'class': !base.isUnstyled.value && styleClass,
      'p-bind': base.ptm('mask'),
    })!
    container.value?.appendChild(mask)
  }

  if (props.autoZIndex) {
    // Same channel as Options API `this.$diatonicvue.config...`: globalProperties
    // in production, VTU mocks through the component proxy in tests.
    ZIndex.set('modal', mask, props.baseZIndex || base.hostInstance.$diatonicvue.config.zIndex.modal)
  }

  isBlocked.value = true
  emit('block')
}

function unblock() {
  if (mask) {
    !base.isUnstyled.value && addClass(mask, 'p-overlay-mask-leave-active')

    // `let` before the closure avoids the no-use-before-define warning the
    // original's `const handleAnimationEnd` / `const fallbackTimer` order had;
    // semantics identical (the listener is only registered after assignment).
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined

    const handleAnimationEnd = () => {
      clearTimeout(fallbackTimer)
      mask?.removeEventListener('animationend', handleAnimationEnd)
      mask?.removeEventListener('webkitAnimationEnd', handleAnimationEnd)
    }

    fallbackTimer = setTimeout(() => {
      removeMask()
    }, 300)

    if (hasCSSAnimation(mask)) {
      mask.addEventListener('animationend', handleAnimationEnd)
      mask.addEventListener('webkitAnimationEnd', handleAnimationEnd)
    }
  }
  else {
    removeMask()
  }
}

function removeMask() {
  ZIndex.clear(mask!)

  if (props.fullScreen) {
    document.body.removeChild(mask!)
    unblockBodyScroll()
  }
  else {
    container.value?.removeChild(mask!)
  }

  isBlocked.value = false
  emit('unblock')
}

watch(() => props.blocked, (newValue) => {
  if (newValue === true)
    block()
  else unblock()
})

onMounted(() => {
  if (props.blocked) {
    block()
  }
})
</script>

<template>
  <div ref="container" :class="base.cx('root')" :aria-busy="isBlocked" v-bind="base.ptmi('root')">
    <slot />
  </div>
</template>
