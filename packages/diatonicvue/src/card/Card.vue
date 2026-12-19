<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import CardStyle from 'diatonicvue/card/style'
import { provide } from 'vue'

defineOptions({
  name: 'Card',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
})

const base = useBaseComponent(props, {
  style: CardStyle,
})

// Provide $pcCard and $parentInstance (mirroring BaseCard's provide topology)
provide('$pcCard', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <div v-if="$slots.header" :class="base.cx('header')" v-bind="base.ptm('header')">
      <slot name="header" />
    </div>
    <div :class="base.cx('body')" v-bind="base.ptm('body')">
      <div v-if="$slots.title || $slots.subtitle" :class="base.cx('caption')" v-bind="base.ptm('caption')">
        <div v-if="$slots.title" :class="base.cx('title')" v-bind="base.ptm('title')">
          <slot name="title" />
        </div>
        <div v-if="$slots.subtitle" :class="base.cx('subtitle')" v-bind="base.ptm('subtitle')">
          <slot name="subtitle" />
        </div>
      </div>
      <div :class="base.cx('content')" v-bind="base.ptm('content')">
        <slot name="content" />
      </div>
      <div v-if="$slots.footer" :class="base.cx('footer')" v-bind="base.ptm('footer')">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>
