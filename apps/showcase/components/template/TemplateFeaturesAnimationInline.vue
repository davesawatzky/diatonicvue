<script setup lang="ts">
import { getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  inlineFeaturesData: {
    type: null,
    default: null,
  },
  parentHandleClick: {
    type: null,
    default: null,
  },
  parentHandleHover: {
    type: null,
    default: null,
  },
  parentID: {
    type: null,
    default: null,
  },
  inlineSeconds: {
    type: Number,
    default: 1000,
  },
})

const instance = getCurrentInstance()

const selectedID = ref(1)
const hoveredID = ref<number | null>(null)
const intervalId = ref<ReturnType<typeof setInterval> | undefined>(undefined)

let observer: IntersectionObserver | null = null
let timeout: ReturnType<typeof setTimeout> | undefined

function handleClick(id: number) {
  selectedID.value = id
}
function handleBtnClick(id: number) {
  handleClick(id)
  props.parentHandleClick(props.parentID)
  clearInterval(intervalId.value)
}
function startInterval() {
  intervalId.value = setInterval(() => {
    selectedID.value = selectedID.value === props.inlineFeaturesData.length
      ? 1
      : selectedID.value + 1
  }, props.inlineSeconds)
}
function enterCardArea(id: number) {
  hoveredID.value = id
  props.parentHandleHover(props.parentID, 'onMouseEnter')
}
function leaveCardArea() {
  hoveredID.value = null
  props.parentHandleHover(props.parentID, 'onMouseLeave')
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
        startInterval()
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
  el && observer?.unobserve(el)
  clearInterval(intervalId.value)
})
</script>

<template>
  <div class="w-full py-8 rounded-xl bg-surface-50 dark:bg-surface-800 relative flex flex-col items-center justify-center">
    <div class="hidden sm:flex items-center gap-0.5 xl:gap-1 rounded-full border border-surface p-1 w-[90%] bg-surface-0 dark:bg-surface-900">
      <template v-for="(data, index) in inlineFeaturesData" :key="index">
        <button
          :class="`flex-1 py-1 px-1 lg:px-2 rounded-full text-surface-900 dark:text-surface-0 border-none outline-none text-xs font-medium transition-all hover:bg-surface-200 dark:hover:bg-surface-700 cursor-pointer ${
            data.id === selectedID ? 'bg-surface-200 dark:bg-surface-700' : 'bg-transparent'
          }`"
          @click="handleBtnClick(data.id)"
          @mouseenter="enterCardArea(data.id)"
          @mouseleave="leaveCardArea"
        >
          {{ data.title }}
        </button>
      </template>
    </div>
    <div class="w-[90%] h-fit overflow-hidden relative flex mt-5 rounded-lg shadow-[0px_0px_48px_0px_rgba(0,0,0,0.08)]">
      <img class="max-h-96 w-full h-auto object-cover object-top flex" :src="inlineFeaturesData[selectedID - 1].src" alt="Animation Inline Feature Image">
    </div>
  </div>
</template>
