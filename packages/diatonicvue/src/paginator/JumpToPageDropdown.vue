<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import JTPSelect from 'diatonicvue/select'
import { computed } from 'vue'

defineOptions({
  name: 'JumpToPageDropdown',
})

const props = defineProps({
  ...baseComponentProps,
  // Own props (verbatim — JumpToPageDropdown extends BaseComponent directly;
  // `templates: null` normalizes to `{}` untyped, compiler passes the option
  // through verbatim).
  page: Number,
  pageCount: Number,
  disabled: Boolean,
  templates: null,
})

const emit = defineEmits(['page-change'])

// Declares `hostName: 'Paginator'` — the host walker resolves Paginator's
// $style through the `$parentInstance` chain (DockSub/ToastMessage
// precedent) → no own style, no state, no exposed.
const base = useBaseComponent(props, { hostName: 'Paginator' })

const pageOptions = computed(() => {
  const opts: { label: string, value: number }[] = []

  for (let i = 0; i < (props.pageCount ?? 0); i++) {
    opts.push({
      label: String(i + 1),
      value: i,
    })
  }

  return opts
})

function onChange(value: number) {
  emit('page-change', value)
}
</script>

<template>
  <JTPSelect
    :model-value="page"
    :options="pageOptions"
    option-label="label"
    option-value="value"
    :class="base.cx('pcJumpToPageDropdown')"
    :disabled="disabled"
    :unstyled="unstyled"
    :pt="base.ptm('pcJumpToPageDropdown')"
    data-pc-group-section="pagedropdown"
    @update:model-value="onChange($event as number)"
  >
    <template v-if="templates.jumptopagedropdownicon" #dropdownicon="slotProps">
      <component :is="templates.jumptopagedropdownicon" :class="slotProps.class" />
    </template>
  </JTPSelect>
</template>
