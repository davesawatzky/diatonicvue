<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import JTPInput from 'diatonicvue/inputnumber'
import { computed, ref, watch } from 'vue'

defineOptions({
  name: 'JumpToPageInput',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // Own props (verbatim — JumpToPageInput extends BaseComponent directly).
  page: Number,
  pageCount: Number,
  disabled: Boolean,
})

const emit = defineEmits(['page-change'])

// Declares `hostName: 'Paginator'` — the host walker resolves Paginator's
// $style through the `$parentInstance` chain (DockSub/ToastMessage
// precedent) → no own style, no state, no exposed.
const base = useBaseComponent(props, { hostName: 'Paginator' })

// Mirrors the original's `data()` state.
const d_page = ref(props.page)

const inputArialabel = computed(() => base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria.jumpToPageInputLabel : undefined)

watch(() => props.page, (newValue) => {
  d_page.value = newValue
})

function onChange(value: number) {
  if (value !== props.page) {
    d_page.value = value
    emit('page-change', value - 1)
  }
}
</script>

<template>
  <JTPInput ref="jtpInput" :model-value="d_page" :class="base.cx('pcJumpToPageInputText')" :aria-label="inputArialabel" :disabled="disabled" :unstyled="unstyled" :pt="base.ptm('pcJumpToPageInputText')" @update:model-value="onChange" />
</template>
