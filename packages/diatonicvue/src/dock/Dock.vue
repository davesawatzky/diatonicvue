<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import DockStyle from 'diatonicvue/dock/style'
import { computed, onBeforeUnmount, onMounted, provide, reactive, ref } from 'vue'
import DockSub from './DockSub.vue'

defineOptions({
  name: 'Dock',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  position: {
    type: String,
    default: 'bottom',
  },
  model: {
    type: null,
  },
  // NB: `class`/`style` are DECLARED props in BaseDock (original quirk) —
  // the attrs never reach `$attrs`; `containerClass`/`:style` pick them up
  // from props.
  class: {
    type: null,
  },
  style: {
    type: null,
  },
  tooltipOptions: {
    type: null,
  },
  menuId: {
    type: String,
    default: null,
  },
  tabindex: {
    type: Number,
    default: 0,
  },
  breakpoint: {
    type: String,
    default: '960px',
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

// Mirrors the original's `data() { query, queryMatches }`. Rides `state` for
// the `$params.state`/`$data` surface.
const query = ref<MediaQueryList | null>(null)
const queryMatches = ref(false)

const state = reactive({ query, queryMatches })

// DockStyle's `root` class callback reads `instance.queryMatches` through
// the facade (Dock calls `cx('root')` itself).
const exposed: Record<string, unknown> = { queryMatches }

const base = useBaseComponent(props, {
  style: DockStyle,
  state,
  exposed,
})

// The original's root-level custom option `matchMediaListener: null` (a
// non-reactive instance field) → closure let (ToastMessage precedent).
let matchMediaListener: (() => void) | null = null

const containerClass = computed(() => {
  return [
    props.class,
    base.cx('root'),
  ]
})

function bindMatchMediaListener() {
  if (!matchMediaListener) {
    const mediaQuery = matchMedia(`(max-width: ${props.breakpoint})`)

    query.value = mediaQuery
    queryMatches.value = mediaQuery.matches

    matchMediaListener = () => {
      queryMatches.value = mediaQuery.matches
      // NB: the original also wrote `this.mobileActive = false` here — an
      // UNDECLARED property (lands on the render ctx, non-reactive) that
      // nothing in the repo ever reads; dead write, dropped.
    }

    query.value.addEventListener('change', matchMediaListener)
  }
}

function unbindMatchMediaListener() {
  if (matchMediaListener) {
    query.value!.removeEventListener('change', matchMediaListener)
    matchMediaListener = null
  }
}

onMounted(() => {
  bindMatchMediaListener()
})

onBeforeUnmount(() => {
  unbindMatchMediaListener()
})

// Provide $pcDock and $parentInstance (mirroring BaseDock's provide
// topology)
provide('$pcDock', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="containerClass" :style="style" v-bind="base.ptmi('root')">
    <DockSub :model="model" :templates="$slots" :tooltip-options="tooltipOptions" :position="position" :menu-id="menuId" :aria-label="ariaLabel" :aria-labelledby="ariaLabelledby" :tabindex="tabindex" :pt="pt" :unstyled="unstyled" />
  </div>
</template>
