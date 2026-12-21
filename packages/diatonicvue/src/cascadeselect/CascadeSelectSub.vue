<script setup lang="ts">
import type { ComponentPublicInstance, PropType } from 'vue'
import type { ProcessedOption } from './CascadeSelect.vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import AngleRightIcon from '@diatonicvue/icons/angleright'
import { equals, isNotEmpty, resolveFieldData } from 'diatonicuix/utils/object'
import vRipple from 'diatonicvue/ripple'
import { ref } from 'vue'

defineOptions({
  name: 'CascadeSelectSub',
})

const props = defineProps({
  ...baseComponentProps,
  // Own props (verbatim — CascadeSelectSub extends BaseComponent directly,
  // not BaseEditableHolder). The original's `optionLabel: String | Function`
  // is a bitwise-or (=0), not a union — Vue normalizes it to an untyped prop
  // (normalizePropsOptions: extend({}, 0) → {}, and validateProp skips
  // `type != null` props), so `type: null` is the behavior-preserving
  // translation; [String, Function] would ADD dev type validation.
  // TODO(phase-3): upstream should declare [String, Function].
  selectId: String,
  focusedOptionId: String,
  options: {
    type: Array as PropType<ProcessedOption[]>,
    default: null,
  },
  optionLabel: {
    type: null,
  },
  optionValue: String,
  optionDisabled: null,
  optionGroupIcon: String,
  optionGroupLabel: String,
  optionGroupChildren: {
    type: [String, Array],
    default: null,
  },
  activeOptionPath: {
    type: Array as PropType<ProcessedOption[]>,
    default: null,
  },
  level: {
    type: Number,
    default: 0,
  },
  templates: null,
  value: null,
})

const emit = defineEmits(['option-change', 'option-focus-change', 'option-focus-enter-change'])

// CascadeSelectSub extends BaseComponent directly (no data()) and declares
// `hostName: 'CascadeSelect'` — the host walker resolves CascadeSelect's
// $style through the `$parentInstance` chain (ToastMessage/MegaMenuSub
// precedent) → no own style, no state.
//
// CascadeSelectStyle's option/optionContent class callbacks run on the Sub's
// facade and read isOptionActive/isOptionSelected/isOptionFocused/
// isOptionDisabled through it — production inline builds leave setupState
// empty, so these go through `exposed` (the only deterministic channel).
const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, {
  hostName: 'CascadeSelect',
  exposed,
})

Object.assign(exposed, {
  isOptionActive,
  isOptionSelected,
  isOptionFocused,
  isOptionDisabled,
})

// Dead in the original too — `container` is written by containerRef but never
// read; the function ref + field are kept verbatim for $refs/API parity.
const container = ref<HTMLElement | null>(null)

function getOptionId(processedOption: ProcessedOption) {
  return `${props.selectId}_${processedOption.key}`
}

function getOptionLabel(processedOption: ProcessedOption) {
  return props.optionLabel
    ? resolveFieldData(processedOption.option, props.optionLabel)
    : processedOption.option
}

// Dead in the original too — kept for API parity (public method on the original instance)
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
function getOptionValue(processedOption: ProcessedOption) {
  return props.optionValue
    ? resolveFieldData(processedOption.option, props.optionValue)
    : processedOption.option
}

function getPTOptions(processedOption: ProcessedOption, index: number, key: string) {
  return base.ptm(key, {
    context: {
      option: processedOption,
      index,
      level: props.level,
      optionGroup: isOptionGroup(processedOption),
      active: isOptionActive(processedOption),
      focused: isOptionFocused(processedOption),
      disabled: isOptionDisabled(processedOption),
    },
  })
}

function isOptionDisabled(processedOption: ProcessedOption) {
  return props.optionDisabled
    ? resolveFieldData(processedOption.option, props.optionDisabled)
    : false
}

function getOptionGroupLabel(processedOption: ProcessedOption) {
  return props.optionGroupLabel
    ? resolveFieldData(processedOption.option, props.optionGroupLabel)
    : null
}

function getOptionGroupChildren(processedOption: ProcessedOption) {
  return processedOption.children
}

function isOptionGroup(processedOption: ProcessedOption) {
  return isNotEmpty(processedOption.children)
}

function isOptionSelected(processedOption: ProcessedOption) {
  return equals(props.value, processedOption?.option)
}

function isOptionActive(processedOption: ProcessedOption) {
  return props.activeOptionPath && props.activeOptionPath.some(path => path.key === processedOption.key)
}

function isOptionFocused(processedOption: ProcessedOption) {
  return props.focusedOptionId === getOptionId(processedOption)
}

function getOptionLabelToRender(processedOption: ProcessedOption) {
  return isOptionGroup(processedOption)
    ? getOptionGroupLabel(processedOption)
    : getOptionLabel(processedOption)
}

function onOptionClick(event: MouseEvent, processedOption: ProcessedOption) {
  emit('option-change', { originalEvent: event, processedOption, isFocus: true })
}

function onOptionMouseEnter(event: MouseEvent, processedOption: ProcessedOption) {
  emit('option-focus-enter-change', { originalEvent: event, processedOption })
}

function onOptionMouseMove(event: MouseEvent, processedOption: ProcessedOption) {
  emit('option-focus-change', { originalEvent: event, processedOption })
}

function containerRef(el: Element | ComponentPublicInstance | null) {
  // :ref on a <ul> — an element at runtime, never a component instance
  container.value = el as HTMLElement | null
}

// Dead in the template too — kept for API parity (public method on the original instance)
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
function listAriaLabel() {
  return base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.listLabel : undefined
}
</script>

<template>
  <ul :ref="containerRef" :class="base.cx('list')" v-bind="level === 0 ? base.ptm('list') : base.ptm('optionList')">
    <template v-for="(processedOption, index) of options" :key="getOptionLabelToRender(processedOption)">
      <li
        :id="getOptionId(processedOption)"
        :class="base.cx('option', { processedOption })"
        role="treeitem"
        :aria-label="getOptionLabelToRender(processedOption)"
        :aria-selected="isOptionGroup(processedOption) ? undefined : isOptionSelected(processedOption)"
        :aria-expanded="isOptionGroup(processedOption) ? isOptionActive(processedOption) : undefined"
        :aria-level="level + 1"
        :aria-setsize="options.length"
        :aria-posinset="index + 1"
        v-bind="getPTOptions(processedOption, index, 'option')"
        :data-p-option-group="isOptionGroup(processedOption)"
        :data-p-active="isOptionActive(processedOption)"
        :data-p-focus="isOptionFocused(processedOption)"
        :data-p-disabled="isOptionDisabled(processedOption)"
      >
        <div
          v-ripple
          :class="base.cx('optionContent')"
          v-bind="getPTOptions(processedOption, index, 'optionContent')"
          @click="onOptionClick($event, processedOption)"
          @mouseenter="onOptionMouseEnter($event, processedOption)"
          @mousemove="onOptionMouseMove($event, processedOption)"
        >
          <component :is="templates.option" v-if="templates.option" :option="processedOption.option" :selected="isOptionGroup(processedOption) ? false : isOptionSelected(processedOption)" />
          <span v-else :class="base.cx('optionText')" v-bind="getPTOptions(processedOption, index, 'optionText')">{{ getOptionLabelToRender(processedOption) }}</span>
          <template v-if="isOptionGroup(processedOption)">
            <span :class="base.cx('groupIconContainer')">
              <component :is="templates.optiongroupicon" v-if="templates.optiongroupicon" :class="base.cx('groupIcon')" />
              <span v-else-if="optionGroupIcon" :class="[base.cx('groupIcon'), optionGroupIcon]" aria-hidden="true" v-bind="getPTOptions(processedOption, index, 'groupIcon')" />
              <AngleRightIcon v-else :class="base.cx('groupIcon')" aria-hidden="true" v-bind="getPTOptions(processedOption, index, 'groupIcon')" />
            </span>
          </template>
        </div>
        <CascadeSelectSub
          v-if="isOptionGroup(processedOption) && isOptionActive(processedOption)"
          role="group"
          :class="base.cx('optionList')"
          :select-id="selectId"
          :focused-option-id="focusedOptionId"
          :options="getOptionGroupChildren(processedOption)"
          :active-option-path="activeOptionPath"
          :level="level + 1"
          :templates="templates"
          :option-label="optionLabel"
          :option-value="optionValue"
          :option-disabled="optionDisabled"
          :option-group-icon="optionGroupIcon"
          :option-group-label="optionGroupLabel"
          :option-group-children="optionGroupChildren"
          :value="value"
          :pt="pt"
          :unstyled="unstyled"
          @option-change="$emit('option-change', $event)"
          @option-focus-change="$emit('option-focus-change', $event)"
          @option-focus-enter-change="$emit('option-focus-enter-change', $event)"
        />
      </li>
    </template>
  </ul>
</template>
