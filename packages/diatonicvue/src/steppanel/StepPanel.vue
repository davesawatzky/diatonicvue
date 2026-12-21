<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import { find, findSingle } from 'diatonicuix/utils/dom'
import { findIndexInList } from 'diatonicuix/utils/object'
import StepPanelStyle from 'diatonicvue/steppanel/style'
import { computed, inject, onMounted, onUpdated, provide, reactive, ref } from 'vue'
import StepperSeparator from '../stepper/StepperSeparator.vue'

defineOptions({
  name: 'StepPanel',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  value: {
    type: [String, Number],
    default: undefined,
  },
  asChild: {
    type: Boolean,
    default: false,
  },
  as: {
    type: [String, Object],
    default: 'DIV',
  },
})

// Original's `inject: { $pcStepper/$pcStepItem/$pcStepList: { default: null } }`
// — $pcStepper is the (Options API) Stepper's public instance (BaseStepper
// provides it): `.$el`, `.$id`, `.d_value` and updateValue are read directly.
// $pcStepItem/$pcStepList are the converted StepItem/StepList facades (`.$el`
// rides the public-proxy fallback → vnode.el).
interface PcStepperShape {
  $el: Element
  $id: string
  d_value?: unknown
  updateValue: (value: string | number | undefined) => void
}

interface PcStepItemShape {
  value?: string | number
  $el: Element
}

interface PcStepListShape {
  $el: Element
}

const $pcStepper = inject<PcStepperShape | null>('$pcStepper', null)
const $pcStepItem = inject<PcStepItemShape | null>('$pcStepItem', null)
const $pcStepList = inject<PcStepListShape | null>('$pcStepList', null)

// Mirrors the original's `data() { isSeparatorVisible }`. Rides `state` for
// the `$params.state`/`$data` surface.
const isSeparatorVisible = ref(false)

const state = reactive({ isSeparatorVisible })

// Template ref for the root element (the original's `this.$el`) — Slider/
// Textarea precedent, attached to both non-asChild branches (only one renders
// at a time). NB: in `asChild` mode the original's `$el` is the slot content's
// first node while the ref stays null, but `updateSeparator`'s write
// (isSeparatorVisible) is only rendered in the vertical+!asChild branch → the
// divergence is invisible.
const rootEl = ref<HTMLElement | null>(null)

const isVertical = computed(() => {
  return !!$pcStepItem
})

const active = computed(() => {
  // NB: the original recomputes the active value here instead of reading the
  // `activeValue` computed below (kept verbatim).
  const activeValue = $pcStepItem
    ? $pcStepItem?.value
    : props.value

  return activeValue === $pcStepper?.d_value
})

// StepPanelStyle's `root` class callback reads `instance.isVertical`/
// `instance.active` as PROPERTY reads (computeds, not calls) through the
// facade.
const exposed: Record<string, unknown> = { isVertical, active }

const base = useBaseComponent(props, {
  style: StepPanelStyle,
  state,
  exposed,
})

const activeValue = computed(() => {
  return isVertical.value
    ? $pcStepItem?.value
    : props.value
})

const id = computed(() => {
  return `${$pcStepper?.$id}_steppanel_${activeValue.value}`
})

const ariaControls = computed(() => {
  return `${$pcStepper?.$id}_step_${activeValue.value}`
})

const a11yAttrs = computed(() => {
  return {
    'id': id.value,
    'role': 'tabpanel',
    'aria-controls': ariaControls.value,
    'data-pc-name': 'steppanel',
    'data-p-active': active.value,
  }
})

const ptParams = computed(() => {
  return {
    context: {
      active: active.value,
    },
  }
})

const dataP = computed(() => {
  return cn({
    vertical: $pcStepItem != null,
  })
})

function updateSeparator() {
  if (rootEl.value) {
    const stepElements = find($pcStepper!.$el, '[data-pc-name="step"]')
    const stepPanelEl = findSingle((isVertical.value ? $pcStepItem?.$el : $pcStepList?.$el)!, '[data-pc-name="step"]')
    const stepPanelIndex = findIndexInList(stepPanelEl, stepElements)

    isSeparatorVisible.value = isVertical.value && stepPanelIndex !== stepElements.length - 1
  }
}

function getPTOptions(key: string) {
  const _ptm = key === 'root'
    ? base.ptmi
    : base.ptm

  return _ptm(key, {
    context: {
      active: active.value,
    },
  })
}

function updateValue(val: string | number | undefined) {
  $pcStepper!.updateValue(val)
}

onMounted(() => {
  updateSeparator()
})

onUpdated(() => {
  updateSeparator()
})

// Provide $pcStepPanel and $parentInstance (mirroring BaseStepPanel's provide
// topology)
provide('$pcStepPanel', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <template v-if="isVertical">
    <template v-if="!asChild">
      <transition name="p-collapsible" v-bind="base.ptm('transition')">
        <component :is="as" v-show="active" :id="id" ref="rootEl" :class="base.cx('root')" role="tabpanel" :aria-controls="ariaControls" :data-p="dataP" v-bind="getPTOptions('root')">
          <div :class="base.cx('contentWrapper')" v-bind="base.ptm('contentWrapper', ptParams)">
            <StepperSeparator v-if="isSeparatorVisible" :data-p="dataP" />
            <div :class="base.cx('content')" :data-p="dataP" v-bind="getPTOptions('content')">
              <slot :active="active" :activateCallback="(val: string | number | undefined) => updateValue(val)" />
            </div>
          </div>
        </component>
      </transition>
    </template>
    <slot v-else :active="active" :a11yAttrs="a11yAttrs" :activateCallback="(val: string | number | undefined) => updateValue(val)" />
  </template>
  <template v-else>
    <template v-if="!asChild">
      <component :is="as" v-show="active" :id="id" ref="rootEl" :class="base.cx('root')" role="tabpanel" :aria-controls="ariaControls" v-bind="getPTOptions('root')">
        <slot :active="active" :activateCallback="(val: string | number | undefined) => updateValue(val)" />
      </component>
    </template>
    <slot v-else-if="asChild && active" :active="active" :a11yAttrs="a11yAttrs" :activateCallback="(val: string | number | undefined) => updateValue(val)" />
  </template>
</template>
