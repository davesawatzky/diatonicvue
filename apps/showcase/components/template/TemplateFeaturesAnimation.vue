<script setup lang="ts">
import type { PropType } from 'vue'
import { getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue'

interface FeatureItem {
  id: number
  title: string
  description?: string
  slotType?: string
  type?: string
  inlineFeaturesData?: unknown[]
  src?: string
  alt?: string
  [key: string]: unknown
}

const props = defineProps({
  featuresData: {
    type: Array as PropType<FeatureItem[]>,
    default: () => [],
  },
  title: {
    type: String,
    default: null,
  },
})

const instance = getCurrentInstance()

const selectedID = ref(1)
const intervalIds = ref<ReturnType<typeof setInterval>[]>([])
const cancelInterval = ref(false)
const hoveredID = ref<number | null>(null)
const visible = ref(false)
const animationSeconds = ref(8000)

let observer: IntersectionObserver | null = null
let timeout: ReturnType<typeof setTimeout> | undefined

function enterCardArea(id: number) {
  hoveredID.value = id
  handleHover(id, 'onMouseEnter')
}
function leaveCardArea(id: number) {
  hoveredID.value = null
  handleHover(id, 'onMouseLeave')
}
function orderNumber(index: number) {
  return (index + 1).toLocaleString('en-US', {
    minimumIntegerDigits: 2,
    useGrouping: false,
  })
}
function clearAllIntervals() {
  if (intervalIds.value.length <= 0) {
    return
  }
  intervalIds.value.forEach(intervalId => clearInterval(intervalId))
  intervalIds.value = []
}
function createInterval() {
  const interval = setInterval(() => {
    selectedID.value = selectedID.value === props.featuresData.length
      ? 1
      : selectedID.value + 1
  }, 4000)
  intervalIds.value = [...intervalIds.value, interval]
}
function handleClick(cardId: number) {
  clearAllIntervals()
  selectedID.value = cardId
  cancelInterval.value = true
}
function handleHover(cardId: number, type: 'onMouseEnter' | 'onMouseLeave') {
  if (cancelInterval.value || cardId !== selectedID.value) {
    return
  }
  clearAllIntervals()
  if (type === 'onMouseLeave') {
    selectedID.value = cardId
    createInterval()
  }
}

onMounted(() => {
  const el = instance?.proxy?.$el as Element | undefined
  if (!el)
    return
  observer = new IntersectionObserver(([entry]) => {
    if (!entry)
      return
    clearTimeout(timeout)
    if (entry.isIntersecting) {
      timeout = setTimeout(() => {
        visible.value = entry.isIntersecting
        createInterval()
        observer?.unobserve(el)
      }, 0)
    }
  }, {
    threshold: 0.2,
  })
  observer.observe(el)
})
onBeforeUnmount(() => {
  const el = instance?.proxy?.$el as Element | undefined
  !visible.value && el && observer?.unobserve(el)
  intervalIds.value = []
})
</script>

<template>
  <div class="template-features px-6 py-6 sm:px-10 sm:py-5 lg:py-20 lg:px-8 rounded-2xl lg:rounded-3xl bg-surface-0 dark:bg-surface-900">
    <h2 v-if="title" class="text-center text-surface-900 dark:text-surface-0 text-3xl lg:text-5xl font-semibold lg:pt-0 pt-6 mb-12">
      {{ title }}
    </h2>
    <div
      v-animateonscroll.once="{ enterClass: 'animate-fadein' }"
      class="flex flex-col-reverse lg:flex-row items-start gap-10 w-full max-w-2xl lg:max-w-6xl mx-auto p-4 lg:p-7 rounded-3xl border border-surface animate-duration-500"
    >
      <div class="flex flex-col gap-4 flex-1">
        <template v-for="(data, index) in featuresData" :key="index">
          <div
            :class="`template-features-animation-card group template-features-animation-left-card p-4 flex items-start gap-2 md:gap-4 xl:gap-6 cursor-pointer rounded-xl transition-all hover:bg-primary-50 dark:hover:bg-primary/15 ${
              selectedID === data.id ? 'template-features-animation-card-active rounded-xl bg-primary-50 dark:bg-primary/15 transition-all' : ''
            }`"
            @click="handleClick(data.id)"
            @mouseenter="enterCardArea(data.id)"
            @mouseleave="leaveCardArea(data.id)"
          >
            <div class="template-features-animation-card-order w-14 h-full -mt-1 relative transition-all">
              <div class="text-[2.5rem] font-bold absolute top-0 left-0 text-primary-400 [-webkit-text-stroke:1.2px_var(--p-primary-400)]">
                {{ orderNumber(index) }}
              </div>
              <div
                class="text-[2.5rem] font-bold absolute top-0 left-0 transition-all dark:text-surface-900 group-hover:text-surface-50 dark:group-hover:text-surface-900"
                :class="selectedID === data.id ? 'text-surface-50' : 'text-surface-0'"
              >
                {{ orderNumber(index) }}
              </div>
              <div class="text-[2.5rem] font-bold absolute top-0 left-0 text-transparent">
                {{ orderNumber(index) }}
              </div>
            </div>
            <div class="flex-1">
              <h5 class="text-lg lg:text-xl font-semibold m-0">
                {{ data.title }}
              </h5>
              <p class="text-sm lg:text-base text-muted-color mt-1 mb-0 [&>a]:text-primary [&>a]:hover:underline">
                <template v-if="data.slotType">
                  <slot :name="data.slotType" />
                </template>
                <template v-else>
                  {{ data.description }}
                </template>
              </p>
            </div>
          </div>
        </template>
      </div>
      <div class="flex-1 w-full lg:w-fit rounded-2xl bg-surface-100 dark:bg-surface-800 overflow-hidden flex sm:min-w-[30rem]">
        <TemplateFeaturesAnimationInline
          v-if="featuresData[selectedID - 1]?.type === 'inline-animation'"
          :inline-features-data="featuresData[selectedID - 1]?.inlineFeaturesData"
          :parent-handle-click="handleClick"
          :parent-handle-hover="handleHover"
          :parent-i-d="selectedID"
          :inline-seconds="animationSeconds / (featuresData[selectedID - 1]?.inlineFeaturesData?.length || 1)"
        />
        <img v-else class="w-full h-auto object-cover flex" :src="featuresData[selectedID - 1]?.src" alt="Animation Feature Image">
      </div>
    </div>
  </div>
</template>
