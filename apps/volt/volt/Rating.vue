<script setup lang="ts">
import type { RatingPassThroughOptions, RatingProps } from 'diatonicvue/rating'
import StarIcon from '@diatonicvue/icons/star'
import StarFillIcon from '@diatonicvue/icons/starfill'
import Rating from 'diatonicvue/rating'
import { ref } from 'vue'
import { ptViewMerge } from './utils'

interface Props extends /* @vue-ignore */ RatingProps {}
defineProps<Props>()

const theme = ref<RatingPassThroughOptions>({
  root: `relative flex items-center gap-1 p-disabled:opacity-60 p-disabled:pointer-events-none p-readonly:pointer-events-none`,
  option: `inline-flex items-center cursor-pointer rounded-full
        p-focus-visible:outline p-focus-visible:outline-1 p-focus-visible:outline-offset-2 p-focus-visible:outline-primary`,
})
</script>

<template>
  <Rating
    unstyled
    :pt="theme"
    :pt-options="{
      mergeProps: ptViewMerge,
    }"
  >
    <template #onicon="{ toggleCallback }">
      <StarFillIcon class="text-base w-4 h-4 transition-colors duration-200 text-primary" @click="toggleCallback" />
    </template>
    <template #officon="{ toggleCallback }">
      <StarIcon class="text-surface-500 dark:text-surface-400 text-base w-4 h-4 transition-colors duration-200" @click="toggleCallback" />
    </template>
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps ?? {}" />
    </template>
  </Rating>
</template>
