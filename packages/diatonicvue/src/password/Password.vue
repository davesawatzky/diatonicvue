<script setup lang="ts">
import type { HintedString } from '@diatonicvue/core'
import type { ComponentPublicInstance, PropType } from 'vue'
import type { PasswordMeterStateOptions } from './Password'
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps } from '@diatonicvue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@diatonicvue/core/usebaseinput'
import { ConnectedOverlayScrollHandler } from '@diatonicvue/core/utils'
import EyeIcon from '@diatonicvue/icons/eye'
import EyeSlashIcon from '@diatonicvue/icons/eyeslash'
import TimesIcon from '@diatonicvue/icons/times'
import { cn } from 'diatonicuix/utils'
import { absolutePosition, addStyle, getOuterWidth, isTouchDevice, relativePosition } from 'diatonicuix/utils/dom'
import { ZIndex } from 'diatonicuix/utils/zindex'
import InputText from 'diatonicvue/inputtext'
import OverlayEventBus from 'diatonicvue/overlayeventbus'
import PasswordStyle from 'diatonicvue/password/style'
import Portal from 'diatonicvue/portal'
import { computed, onBeforeUnmount, onMounted, provide, ref } from 'vue'

defineOptions({
  name: 'Password',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
  promptLabel: {
    type: String,
    default: null,
  },
  mediumRegex: {
    type: [String, RegExp],
    default: '^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})',
  },
  strongRegex: {
    type: [String, RegExp],
    default: '^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.{8,})',
  },
  weakLabel: {
    type: String,
    default: null,
  },
  mediumLabel: {
    type: String,
    default: null,
  },
  strongLabel: {
    type: String,
    default: null,
  },
  feedback: {
    type: Boolean,
    default: true,
  },
  appendTo: {
    type: [String, Object] as PropType<HintedString<'body' | 'self'> | HTMLElement>,
    default: 'body',
  },
  toggleMask: {
    type: Boolean,
    default: false,
  },
  hideIcon: {
    type: String,
    default: undefined,
  },
  maskIcon: {
    type: String,
    default: undefined,
  },
  showIcon: {
    type: String,
    default: undefined,
  },
  unmaskIcon: {
    type: String,
    default: undefined,
  },
  showClear: {
    type: Boolean,
    default: false,
  },
  placeholder: {
    type: String,
    default: null,
  },
  required: {
    type: Boolean,
    default: false,
  },
  inputId: {
    type: String,
    default: null,
  },
  inputClass: {
    type: [String, Object],
    default: null,
  },
  inputStyle: {
    type: Object,
    default: null,
  },
  inputProps: {
    type: null,
    default: null,
  },
  panelId: {
    type: String,
    default: null,
  },
  panelClass: {
    type: [String, Object],
    default: null,
  },
  panelStyle: {
    type: Object,
    default: null,
  },
  panelProps: {
    type: null,
    default: null,
  },
  overlayId: {
    type: String,
    default: null,
  },
  overlayClass: {
    type: [String, Object],
    default: null,
  },
  overlayStyle: {
    type: Object,
    default: null,
  },
  overlayProps: {
    type: null,
    default: null,
  },
  ariaLabelledby: {
    type: String,
    default: null,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
  autofocus: {
    type: Boolean,
    default: null,
  },
})

const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'change',
  'focus',
  'blur',
  'invalid',
])

// Mirrors the original's `data()` state.
const overlayVisible = ref(false)
const meter = ref<PasswordMeterStateOptions | null>(null)
const infoText = ref<string | null | undefined>(null)
const focused = ref(false)
const unmasked = ref(false)

// Template refs: the InputText child (its `$el` resolves through the
// facade the composable assigns to `instance.exposed`) and the component root.
const input = ref<{ $el: HTMLInputElement } | null>(null)
const rootEl = ref<HTMLElement | null>(null)

// The original's vestigial `$pcFluid` inject is dropped — only the `$fluid`
// computed (provided by useBaseInput) is read by this component.

// Style callbacks read $filled/focused/$fluid/meter through the facade; the
// exposed object is filled AFTER the call (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseInput(props, {
  style: PasswordStyle,
  exposed: styleExposed,
})

Object.assign(styleExposed, {
  $filled: base.$filled,
  focused,
  $fluid: base.$fluid,
  meter,
})

// Provide $pcPassword and $parentInstance (mirroring BasePassword's provide topology)
provide('$pcPassword', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { d_value, writeValue, $formName, $id } = base

// The original's instance-level (non-reactive) fields — per-instance closure state.
let mediumCheckRegExp: RegExp
let strongCheckRegExp: RegExp
let resizeListener: (() => void) | null = null
let scrollHandler: ConnectedOverlayScrollHandler | null = null
let overlay: HTMLElement | null = null

// Locale reads go through the facade's `instance.proxy` fallback — the same
// channel as Options API `this.$diatonicvue` (globalProperties in production,
// VTU mocks through the component proxy in tests; Rating rule).
const weakText = computed(() => props.weakLabel || base.hostInstance.$diatonicvue.config.locale.weak)
const mediumText = computed(() => props.mediumLabel || base.hostInstance.$diatonicvue.config.locale.medium)
const strongText = computed(() => props.strongLabel || base.hostInstance.$diatonicvue.config.locale.strong)
const promptText = computed(() => props.promptLabel || base.hostInstance.$diatonicvue.config.locale.passwordPrompt)

const inputType = computed(() => unmasked.value ? 'text' : 'password')
const isClearIconVisible = computed(() => props.showClear && base.$filled.value && !props.disabled)
const overlayUniqueId = computed(() => `${$id.value}_overlay`)
const containerDataP = computed(() => {
  return cn({
    fluid: base.$fluid.value,
  })
})
const meterDataP = computed(() => {
  return cn({
    [meter.value?.strength as string]: meter.value?.strength,
  })
})
const overlayDataP = computed(() => {
  return cn({
    [`portal-${props.appendTo}`]: `portal-${props.appendTo}`,
  })
})

onMounted(() => {
  infoText.value = promptText.value
  mediumCheckRegExp = new RegExp(props.mediumRegex)
  strongCheckRegExp = new RegExp(props.strongRegex)
})

onBeforeUnmount(() => {
  unbindResizeListener()

  if (scrollHandler) {
    scrollHandler.destroy()
    scrollHandler = null
  }

  if (overlay) {
    ZIndex.clear(overlay)
    overlay = null
  }
})

function onOverlayEnter(el: Element) {
  ZIndex.set('overlay', el as HTMLElement, base.hostInstance.$diatonicvue.config.zIndex.overlay)

  addStyle(el as HTMLElement, { position: 'absolute', top: '0' })
  alignOverlay()
  bindScrollListener()
  bindResizeListener()

  // Issue: #7508
  base.$attrSelector && el.setAttribute(base.$attrSelector, '')
}

function onOverlayLeave() {
  unbindScrollListener()
  unbindResizeListener()
  overlay = null
}

function onOverlayAfterLeave(el: Element) {
  ZIndex.clear(el as HTMLElement)
}

function alignOverlay() {
  if (props.appendTo === 'self') {
    relativePosition(overlay!, input.value!.$el)
  }
  else {
    overlay!.style.minWidth = `${getOuterWidth(input.value!.$el)}px`
    absolutePosition(overlay!, input.value!.$el)
  }
}

function testStrength(str: string) {
  let level = 0

  if (strongCheckRegExp.test(str))
    level = 3
  else if (mediumCheckRegExp.test(str))
    level = 2
  else if (str.length)
    level = 1

  return level
}

function onInput(event: Event) {
  writeValue((event.target as HTMLInputElement).value, event)
  emit('change', event)
}

function onFocus(event: FocusEvent) {
  focused.value = true

  if (props.feedback) {
    setPasswordMeter()
    overlayVisible.value = true
  }

  emit('focus', event)
}

function onBlur(event: FocusEvent) {
  focused.value = false

  if (props.feedback) {
    overlayVisible.value = false
  }

  emit('blur', event)
}

function onKeyUp(event: KeyboardEvent) {
  if (props.feedback) {
    const value = (event.target as HTMLInputElement).value
    const strength = checkPasswordStrength(value)

    meter.value = strength.meter
    infoText.value = strength.label

    if (event.code === 'Escape') {
      overlayVisible.value && (overlayVisible.value = false)

      return
    }

    if (!overlayVisible.value) {
      overlayVisible.value = true
    }
  }
}

function setPasswordMeter() {
  if (!d_value.value) {
    meter.value = null
    infoText.value = promptText.value

    return
  }

  const strength = checkPasswordStrength(d_value.value)

  meter.value = strength.meter
  infoText.value = strength.label

  if (!overlayVisible.value) {
    overlayVisible.value = true
  }
}

function checkPasswordStrength(value: string) {
  // `label` starts null (the original's initializer); every branch
  // reassigns it from a locale computed whose members are optional
  // (`weak?: string` etc.) — hence the three-member domain.
  let label: string | null | undefined = null
  let strength: PasswordMeterStateOptions | null = null

  switch (testStrength(value)) {
    case 1:
      label = weakText.value
      strength = {
        strength: 'weak',
        width: '33.33%',
      }
      break

    case 2:
      label = mediumText.value
      strength = {
        strength: 'medium',
        width: '66.66%',
      }
      break

    case 3:
      label = strongText.value
      strength = {
        strength: 'strong',
        width: '100%',
      }
      break

    default:
      label = promptText.value
      strength = null
      break
  }

  return { label, meter: strength }
}

function onInvalid(event: Event) {
  emit('invalid', event)
}

function bindScrollListener() {
  if (!scrollHandler) {
    scrollHandler = new ConnectedOverlayScrollHandler(input.value!.$el, () => {
      if (overlayVisible.value) {
        overlayVisible.value = false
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
        overlayVisible.value = false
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

function overlayRef(el: Element | ComponentPublicInstance | null) {
  overlay = el as HTMLElement | null
}

function onMaskToggle() {
  unmasked.value = !unmasked.value
}

function onClearClick(_event: Event) {
  writeValue(null, {})
}

function onOverlayClick(event: MouseEvent) {
  OverlayEventBus.emit('overlay-click', {
    originalEvent: event,
    target: rootEl.value,
  })
}
</script>

<template>
  <div ref="rootEl" :class="base.cx('root')" :style="base.sx('root')" :data-p="containerDataP" v-bind="base.ptmi('root')">
    <InputText
      :id="inputId"
      ref="input"
      :type="inputType"
      :class="[base.cx('pcInputText'), inputClass]"
      :style="inputStyle"
      :default-value="d_value"
      :name="$formName"
      :aria-labelledby="ariaLabelledby"
      :aria-label="ariaLabel"
      :aria-expanded="overlayVisible"
      :aria-controls="overlayVisible ? (overlayProps && overlayProps.id) || overlayId || (panelProps && panelProps.id) || panelId || overlayUniqueId : undefined"
      :aria-haspopup="feedback"
      :placeholder="placeholder"
      :required="required"
      :fluid="fluid"
      :disabled="disabled"
      :variant="variant"
      :invalid="invalid"
      :size="size"
      :autofocus="autofocus"
      v-bind="inputProps"
      :data-p-has-e-icon="toggleMask"
      :pt="base.ptm('pcInputText')"
      :unstyled="unstyled"
      @input="onInput"
      @focus="onFocus"
      @blur="onBlur"
      @keyup="onKeyUp"
      @invalid="onInvalid"
    />
    <!-- TODO: hideicon and showicon slots are deprecated since v4.0 -->
    <slot v-if="toggleMask && unmasked" :name="$slots.maskicon ? 'maskicon' : 'hideicon'" :toggleCallback="onMaskToggle" :class="[base.cx('maskIcon'), maskIcon]" v-bind="base.ptm('maskIcon')">
      <component :is="maskIcon ? 'i' : EyeSlashIcon" :class="[base.cx('maskIcon'), maskIcon]" v-bind="base.ptm('maskIcon')" @click="onMaskToggle" />
    </slot>
    <slot v-if="toggleMask && !unmasked" :name="$slots.unmaskicon ? 'unmaskicon' : 'showicon'" :toggleCallback="onMaskToggle" :class="[base.cx('unmaskIcon')]" v-bind="base.ptm('unmaskIcon')">
      <component :is="unmaskIcon ? 'i' : EyeIcon" :class="[base.cx('unmaskIcon'), unmaskIcon]" v-bind="base.ptm('unmaskIcon')" @click="onMaskToggle" />
    </slot>
    <slot v-if="isClearIconVisible" name="clearicon" :class="base.cx('clearIcon')" :clearCallback="onClearClick" v-bind="base.ptm('clearIcon')">
      <TimesIcon :class="[base.cx('clearIcon')]" v-bind="base.ptm('clearIcon')" @click="onClearClick" />
    </slot>
    <span class="p-hidden-accessible" aria-live="polite" v-bind="base.ptm('hiddenAccesible')" :data-p-hidden-accessible="true">
      {{ infoText }}
    </span>
    <Portal :append-to="appendTo">
      <transition name="p-anchored-overlay" v-bind="base.ptm('transition')" @enter="onOverlayEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave">
        <div
          v-if="overlayVisible"
          :id="overlayId || panelId || overlayUniqueId"
          :ref="overlayRef"
          :class="[base.cx('overlay'), panelClass, overlayClass]"
          :style="[overlayStyle, panelStyle]"
          :data-p="overlayDataP"
          role="dialog"
          aria-live="polite"
          v-bind="{ ...panelProps, ...overlayProps, ...base.ptm('overlay') }"
          @click="onOverlayClick"
        >
          <slot name="header" />
          <slot name="content">
            <div :class="base.cx('content')" v-bind="base.ptm('content')">
              <div :class="base.cx('meter')" v-bind="base.ptm('meter')">
                <div :class="base.cx('meterLabel')" :style="{ width: meter ? meter.width : '' }" :data-p="meterDataP" v-bind="base.ptm('meterLabel')" />
              </div>
              <div :class="base.cx('meterText')" v-bind="base.ptm('meterText')">
                {{ infoText }}
              </div>
            </div>
          </slot>
          <slot name="footer" />
        </div>
      </transition>
    </Portal>
  </div>
</template>
