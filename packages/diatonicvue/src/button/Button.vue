<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import SpinnerIcon from '@diatonicvue/icons/spinner'
import { cn } from 'diatonicuix/utils'
import { isEmpty } from 'diatonicuix/utils/object'
import Badge from 'diatonicvue/badge'
import ButtonStyle from 'diatonicvue/button/style'
import vRipple from 'diatonicvue/ripple'
import { computed, inject, mergeProps, provide, useAttrs, useSlots } from 'vue'

defineOptions({
  name: 'Button',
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
  iconPos: {
    type: String,
    default: 'left',
  },
  iconClass: {
    type: [String, Object],
    default: null,
  },
  badge: {
    type: String,
    default: null,
  },
  badgeClass: {
    type: [String, Object],
    default: null,
  },
  badgeSeverity: {
    type: String,
    default: 'secondary',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  loadingIcon: {
    type: String,
    default: undefined,
  },
  as: {
    type: [String, Object],
    default: 'BUTTON',
  },
  asChild: {
    type: Boolean,
    default: false,
  },
  link: {
    type: Boolean,
    default: false,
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
  variant: {
    type: String,
    default: null,
  },
  plain: {
    type: Boolean,
    default: false,
  },
  fluid: {
    type: Boolean,
    default: null,
  },
})

// Inject
const $pcFluid = inject<unknown>('$pcFluid', null)

// Use attrs for the disabled check (Button reads from $attrs)
const attrs = useAttrs()
const slots = useSlots()

// Computeds
const disabled = computed(() => {
  return attrs.disabled || attrs.disabled === '' || props.loading
})

const defaultAriaLabel = computed(() => {
  return props.label
    ? props.label + (props.badge
      ? ` ${props.badge}`
      : '')
    : attrs.ariaLabel
})

const hasIcon = computed(() => {
  return props.icon || slots.icon
})

const asAttrs = computed(() => {
  return props.as === 'BUTTON'
    ? { type: 'button', disabled: disabled.value }
    : undefined
})

const a11yAttrs = computed(() => {
  return {
    'aria-label': defaultAriaLabel.value,
    'data-pc-name': 'button',
    'data-p-disabled': disabled.value,
    'data-p-severity': props.severity,
  }
})

const hasFluid = computed(() => {
  return isEmpty(props.fluid)
    ? !!$pcFluid
    : props.fluid
})

const dataP = computed(() => {
  return cn({
    [props.size]: props.size,
    'icon-only': hasIcon.value && !props.label && !props.badge,
    'loading': props.loading,
    'fluid': hasFluid.value,
    'rounded': props.rounded,
    'raised': props.raised,
    'outlined': props.outlined || props.variant === 'outlined',
    'text': props.text || props.variant === 'text',
    'link': props.link || props.variant === 'link',
    'vertical': (props.iconPos === 'top' || props.iconPos === 'bottom') && props.label,
  })
})

const dataIconP = computed(() => {
  return cn({
    [props.iconPos]: props.iconPos,
    [props.size]: props.size,
  })
})

const dataLabelP = computed(() => {
  return cn({
    [props.size]: props.size,
    'icon-only': hasIcon.value && !props.label && !props.badge,
  })
})

const base = useBaseComponent(props, {
  style: ButtonStyle,
  // ButtonStyle's root class reads `instance.hasIcon` / `instance.hasFluid`.
  // <script setup> bindings are deliberately not surfaced on the public instance
  // proxy (Vue's hasSetupBinding excludes `__isScriptSetup`), so the hostInstance
  // facade can't resolve them via its `instance.proxy` fallthrough. `exposed` is
  // the intended channel — the Proxy unwraps these refs on access, so style/PT
  // callbacks see them as `instance.hasIcon` / `instance.hasFluid`.
  exposed: { hasIcon, hasFluid },
})

// Provide $pcButton and $parentInstance (mirroring BaseButton's provide topology)
provide('$pcButton', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// Methods
function getPTOptions(key: string) {
  const _ptm = key === 'root'
    ? base.ptmi
    : base.ptm

  return _ptm(key, {
    context: {
      disabled: disabled.value,
    },
  })
}

// attrs computed (merged from asAttrs, a11yAttrs, and PT options)
const mergedAttrs = computed(() => {
  return mergeProps(asAttrs.value ?? {}, a11yAttrs.value, getPTOptions('root'))
})
</script>

<template>
  <component :is="props.as" v-if="!props.asChild" v-ripple :class="base.cx('root')" :data-p="dataP" v-bind="mergedAttrs">
    <slot>
      <slot v-if="props.loading" name="loadingicon" :class="[base.cx('loadingIcon'), base.cx('icon')]" v-bind="base.ptm('loadingIcon')">
        <span v-if="props.loadingIcon" :class="[base.cx('loadingIcon'), base.cx('icon'), props.loadingIcon]" v-bind="base.ptm('loadingIcon')" />
        <SpinnerIcon v-else :class="[base.cx('loadingIcon'), base.cx('icon')]" spin v-bind="base.ptm('loadingIcon')" />
      </slot>
      <slot v-else name="icon" :class="[base.cx('icon')]" v-bind="base.ptm('icon')">
        <span v-if="props.icon" :class="[base.cx('icon'), props.icon, props.iconClass]" :data-p="dataIconP" v-bind="base.ptm('icon')" />
      </slot>
      <span v-if="props.label" :class="base.cx('label')" v-bind="base.ptm('label')" :data-p="dataLabelP">{{ props.label }}</span>
      <Badge v-if="props.badge" :value="props.badge" :class="props.badgeClass" :severity="props.badgeSeverity" :unstyled="props.unstyled" :pt="base.ptm('pcBadge')" />
    </slot>
  </component>
  <slot v-else :class="base.cx('root')" :a11yAttrs="a11yAttrs" />
</template>
