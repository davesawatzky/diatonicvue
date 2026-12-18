<script setup lang="ts">
import type { PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import vRipple from 'diatonicvue/ripple'

defineOptions({
  name: 'PageLinks',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // Own props (verbatim — PageLinks extends BaseComponent directly).
  value: {
    type: Array as PropType<number[]>,
  },
  page: Number,
})

const emit = defineEmits(['click'])

// Declares `hostName: 'Paginator'` — the host walker resolves Paginator's
// $style through the `$parentInstance` chain (DockSub/ToastMessage
// precedent) → no own style, no state, no exposed.
const base = useBaseComponent(props, { hostName: 'Paginator' })

function getPTOptions(pageLink: number, key: string) {
  return base.ptm(key, {
    context: {
      active: pageLink === props.page,
    },
  })
}

function onPageLinkClick(event: MouseEvent, pageLink: number) {
  emit('click', {
    originalEvent: event,
    value: pageLink,
  })
}

function ariaPageLabel(value: number) {
  return base.hostInstance.$diatonicvue.config.locale.aria
    ? base.hostInstance.$diatonicvue.config.locale.aria.pageLabel.replace(/\{page\}/g, value)
    : undefined
}
</script>

<template>
  <span :class="base.cx('pages')" v-bind="base.ptm('pages')">
    <button
      v-for="pageLink of value"
      :key="pageLink"
      v-ripple
      :class="base.cx('page', { pageLink })"
      type="button"
      :aria-label="ariaPageLabel(pageLink)"
      :aria-current="pageLink - 1 === page ? 'page' : undefined"
      v-bind="getPTOptions(pageLink - 1, 'page')"
      :data-p-active="pageLink - 1 === page"
      @click="onPageLinkClick($event, pageLink)"
    >
      {{ pageLink }}
    </button>
  </span>
</template>
