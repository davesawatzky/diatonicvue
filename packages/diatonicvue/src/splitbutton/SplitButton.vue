<script setup lang="ts">
import type { HintedString } from '@diatonicvue/core'
import type { MenuItem } from 'diatonicvue/menuitem'
import type { PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import { isEmpty } from 'diatonicuix/utils/object'
import PVSButton from 'diatonicvue/button'
import SplitButtonStyle from 'diatonicvue/splitbutton/style'
import PVSMenu from 'diatonicvue/tieredmenu'
import { computed, inject, provide, reactive, ref, watch } from 'vue'

defineOptions({
  name: 'SplitButton',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  label: {
    type: String,
    default: null,
  },
  icon: {
    type: String,
    default: null,
  },
  model: {
    type: Array as PropType<MenuItem[]>,
    default: null,
  },
  autoZIndex: {
    type: Boolean,
    default: true,
  },
  baseZIndex: {
    type: Number,
    default: 0,
  },
  appendTo: {
    type: [String, Object] as PropType<HintedString<'body' | 'self'> | HTMLElement>,
    default: 'body',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  fluid: {
    type: Boolean,
    default: null,
  },
  // NB: `class`/`style` are DECLARED props in BaseSplitButton (original
  // quirk) — the attrs never reach `$attrs`; `containerClass`/`:style` pick
  // them up from props.
  class: {
    type: null,
    default: null,
  },
  style: {
    type: null,
    default: null,
  },
  buttonProps: {
    type: null,
    default: null,
  },
  menuButtonProps: {
    type: null,
    default: null,
  },
  menuButtonIcon: {
    type: String,
    default: undefined,
  },
  dropdownIcon: {
    type: String,
    default: undefined,
  },
  severity: {
    type: String,
    default: null,
  },
  raised: {
    type: Boolean,
    default: false,
  },
  rounded: {
    type: Boolean,
    default: false,
  },
  text: {
    type: Boolean,
    default: false,
  },
  outlined: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String,
    default: null,
  },
  plain: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['click'])

// Original's `inject: { $pcFluid: { default: null } }` — plain injected value
// (the Fluid facade), truthiness-checked only.
const $pcFluid = inject<unknown>('$pcFluid', null)

// Mirrors the original's `data() { isExpanded }`. Rides `state` for the
// `$params.state`/`$data` surface (SplitButtonState contract).
const isExpanded = ref(false)

const state = reactive({ isExpanded })

// Template refs — `menu` resolves to the (Options API) TieredMenu public
// instance; `button` to the converted Button's facade (`.$el` rides the
// facade target getter, InputNumber precedent).
const menu = ref()
const button = ref()

const hasFluid = computed(() => {
  return isEmpty(props.fluid)
    ? !!$pcFluid
    : props.fluid
})

// SplitButtonStyle reads `instance.hasFluid` through the facade.
const exposed: Record<string, unknown> = { hasFluid }

const base = useBaseComponent(props, {
  style: SplitButtonStyle,
  exposed,
  state,
})

const containerClass = computed(() => {
  return [
    base.cx('root'),
    props.class,
  ]
})

// Mirrors the original's `mounted() { this.$watch('$refs.menu.visible',
// ...) }`. Registered at setup scope (guaranteed auto-disposal);
// behaviorally identical — the template ref is unset during setup (the
// getter yields undefined, matching the menu's initial `visible: false`
// baseline) and re-evaluates once `menu` mounts, tracking TieredMenu's
// reactive `visible` data from then on.
watch(() => menu.value?.visible, (newValue) => {
  isExpanded.value = newValue
})

// Spec-gated: `wrapper.vm.onDropdownButtonClick()` / `onDefaultButtonClick()`
// are DIRECT vm calls — kept as top-level bindings (not in facade `exposed`)
// per the VTU spy-routing rule.
function onDropdownButtonClick(event?: Event) {
  if (event) {
    event.preventDefault()
  }

  menu.value.toggle({ currentTarget: base.rootEl.value, relatedTarget: button.value.$el })
  isExpanded.value = menu.value.visible
}

function onDropdownKeydown(event: KeyboardEvent) {
  if (event.code === 'ArrowDown' || event.code === 'ArrowUp') {
    onDropdownButtonClick()
    event.preventDefault()
  }
}

function onDefaultButtonClick(event?: Event) {
  if (isExpanded.value) {
    menu.value.hide(event)
  }

  emit('click', event)
}

// Provide $pcSplitButton and $parentInstance (mirroring BaseSplitButton's
// provide topology)
provide('$pcSplitButton', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="containerClass" :style="style" v-bind="base.ptmi('root')" :data-p-severity="severity">
    <PVSButton
      type="button"
      :class="base.cx('pcButton')"
      :label="label"
      :disabled="disabled"
      :severity="severity"
      :text="text"
      :icon="icon"
      :outlined="outlined"
      :size="size"
      :fluid="fluid"
      :aria-label="label"
      v-bind="buttonProps"
      :pt="base.ptm('pcButton')"
      :unstyled="unstyled"
      @click="onDefaultButtonClick"
    >
      <template v-if="$slots.icon" #icon="slotProps">
        <slot name="icon" :class="slotProps.class">
          <span :class="[icon, slotProps.class]" v-bind="base.ptm('pcButton').icon" data-pc-section="buttonicon" />
        </slot>
      </template>
      <template #default>
        <slot />
      </template>
    </PVSButton>
    <PVSButton
      ref="button"
      type="button"
      :class="base.cx('pcDropdown')"
      :disabled="disabled"
      aria-haspopup="true"
      :aria-expanded="isExpanded"
      :aria-controls="isExpanded ? `${base.$id.value}_overlay` : undefined"
      :severity="severity"
      :text="text"
      :outlined="outlined"
      :size="size"
      :unstyled="unstyled"
      v-bind="menuButtonProps"
      :pt="base.ptm('pcDropdown')"
      @click="onDropdownButtonClick"
      @keydown="onDropdownKeydown"
    >
      <template #icon="slotProps">
        <!-- TODO: menubuttonicon and menuButtonIcon deprecated since v4.0 -->
        <slot :name="$slots.dropdownicon ? 'dropdownicon' : 'menubuttonicon'" :class="slotProps.class">
          <component :is="menuButtonIcon || dropdownIcon ? 'span' : ChevronDownIcon" :class="[dropdownIcon || menuButtonIcon, slotProps.class]" v-bind="base.ptm('pcDropdown').icon" data-pc-section="menubuttonicon" />
        </slot>
      </template>
    </PVSButton>
    <PVSMenu :id="`${base.$id.value}_overlay`" ref="menu" :model="model" :popup="true" :auto-z-index="autoZIndex" :base-z-index="baseZIndex" :append-to="appendTo" :unstyled="unstyled" :pt="base.ptm('pcMenu')">
      <template v-if="$slots.menuitemicon" #itemicon="slotProps">
        <slot name="menuitemicon" :item="slotProps.item" :class="slotProps.class" />
      </template>
      <template v-if="$slots.item" #item="slotProps">
        <slot name="item" :item="slotProps.item" :hasSubmenu="slotProps.hasSubmenu" :label="slotProps.label" :props="slotProps.props" />
      </template>
    </PVSMenu>
  </div>
</template>
