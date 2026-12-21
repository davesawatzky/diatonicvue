<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import { find, findSingle } from 'diatonicuix/utils/dom'
import { findIndexInList } from 'diatonicuix/utils/object'
import StepStyle from 'diatonicvue/step/style'
import { computed, inject, onMounted, onUpdated, provide, reactive, ref } from 'vue'
import StepperSeparator from '../stepper/StepperSeparator.vue'

defineOptions({
  name: 'Step',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  value: {
    type: [String, Number],
    default: undefined,
  },
  disabled: {
    type: Boolean,
    default: false,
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

interface PcStepperShape {
  $el: Element
  $id?: string | number
  linear?: boolean
  isStepActive: (value: unknown) => boolean
  isStepDisabled: () => boolean
  updateValue: (value: unknown) => void
}

interface PcStepItemShape {
  value?: string | number
}

// Original's `inject: { $pcStepper/$pcStepList/$pcStepItem: { default: null } }`
// — $pcStepper is the (Options API) Stepper's public instance (BaseStepper
// provides it): `.$el`, `.$id`, `.linear` and the isStepActive/
// isStepDisabled/updateValue methods are read directly. $pcStepItem/$pcStepList
// are the converted StepItem/StepList facades (`.value` rides props).
// `as` assertion: Step requires a Stepper (see the `active` quirk below) —
// the null default is unreachable in the rendered tree.
const $pcStepper = inject<PcStepperShape | null>('$pcStepper', null) as PcStepperShape
const $pcStepList = inject<unknown>('$pcStepList', null)
const $pcStepItem = inject<PcStepItemShape | null>('$pcStepItem', null)

// Mirrors the original's `data() { isSeparatorVisible, isCompleted }`. Rides
// `state` for the `$params.state`/`$data` surface.
const isSeparatorVisible = ref(false)
const isCompleted = ref(false)

const state = reactive({ isSeparatorVisible, isCompleted })

// Template ref for the root element (the original's `this.$el`) — Slider/
// Textarea precedent. NB: in `asChild` mode the original's `$el` is the slot
// content's first node while the ref stays null, but `updateState`'s writes
// (isSeparatorVisible/isCompleted) are only rendered in the non-asChild
// branch → the divergence is invisible.
const rootEl = ref<HTMLElement | null>(null)

const activeValue = computed(() => {
  return $pcStepItem
    ? $pcStepItem?.value
    : props.value
})

const active = computed(() => {
  // NB: no `?.` on $pcStepper (original quirk — Step requires a Stepper for
  // `active` to evaluate).
  return $pcStepper.isStepActive(activeValue.value)
})

const isStepDisabled = computed(() => {
  return !active.value && ($pcStepper.isStepDisabled() || props.disabled)
})

// StepStyle's `root` class callback reads `instance.active`/
// `instance.isStepDisabled` as PROPERTY reads (computeds, not calls) through
// the facade.
const exposed: Record<string, unknown> = { active, isStepDisabled }

const base = useBaseComponent(props, {
  style: StepStyle,
  state,
  exposed,
})

const id = computed(() => {
  return `${$pcStepper?.$id}_step_${activeValue.value}`
})

const ariaControls = computed(() => {
  return `${$pcStepper?.$id}_steppanel_${activeValue.value}`
})

const a11yAttrs = computed(() => {
  return {
    root: {
      'role': 'presentation',
      'aria-current': active.value ? 'step' : undefined,
      'data-pc-name': 'step',
      'data-pc-section': 'root',
      'data-p-disabled': isStepDisabled.value,
      'data-p-active': active.value,
    },
    header: {
      'id': id.value,
      'role': 'tab',
      // NB: `taindex` typo kept verbatim (original quirk).
      'taindex': props.disabled
        ? -1
        : undefined,
      'aria-controls': ariaControls.value,
      'data-pc-section': 'header',
      'disabled': isStepDisabled.value,
      'onClick': onStepClick,
    },
  }
})

const dataP = computed(() => {
  return cn({
    disabled: isStepDisabled.value,
    readonly: $pcStepper.linear,
    active: active.value,
    completed: isCompleted.value,
    vertical: $pcStepItem != null,
  })
})

function updateState() {
  if (rootEl.value && $pcStepList) {
    const index = findIndexInList(rootEl.value, find($pcStepper.$el, '[data-pc-name="step"]'))
    const activeIndex = findIndexInList(findSingle($pcStepper.$el, '[data-pc-name="step"][data-p-active="true"]'), find($pcStepper.$el, '[data-pc-name="step"]'))
    const stepLen = find($pcStepper.$el, '[data-pc-name="step"]').length

    isSeparatorVisible.value = index !== stepLen - 1
    isCompleted.value = index < activeIndex
  }
}

function getPTOptions(key: string) {
  const _ptm = key === 'root'
    ? base.ptmi
    : base.ptm

  return _ptm(key, {
    context: {
      active: active.value,
      disabled: isStepDisabled.value,
    },
  })
}

function onStepClick() {
  $pcStepper.updateValue(activeValue.value)
}

onMounted(() => {
  updateState()
})

onUpdated(() => {
  updateState()
})

// Provide $pcStep and $parentInstance (mirroring BaseStep's provide topology)
provide('$pcStep', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <component :is="as" v-if="!asChild" ref="rootEl" :class="base.cx('root')" :aria-current="active ? 'step' : undefined" role="presentation" :data-p-active="active" :data-p-disabled="isStepDisabled" :data-p="dataP" v-bind="getPTOptions('root')">
    <button :id="id" :class="base.cx('header')" role="tab" type="button" :tabindex="isStepDisabled ? -1 : undefined" :aria-controls="ariaControls" :disabled="isStepDisabled" :data-p="dataP" v-bind="getPTOptions('header')" @click="onStepClick">
      <span :class="base.cx('number')" :data-p="dataP" v-bind="getPTOptions('number')">{{ activeValue }}</span>
      <span :class="base.cx('title')" :data-p="dataP" v-bind="getPTOptions('title')">
        <slot />
      </span>
    </button>
    <StepperSeparator v-if="isSeparatorVisible" :data-p="dataP" />
  </component>
  <slot v-else :class="base.cx('root')" :active="active" :value="value" :a11yAttrs="a11yAttrs" :activateCallback="onStepClick" />
</template>
