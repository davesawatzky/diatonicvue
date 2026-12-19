<script setup lang="ts">
import type { Chart, ChartTypeRegistry } from 'chart.js'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ChartStyle from 'diatonicvue/chart/style'
import { onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'

defineOptions({
  name: 'Chart',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  type: String,
  data: null,
  options: null,
  plugins: null,
  width: {
    type: Number,
    default: 300,
  },
  height: {
    type: Number,
    default: 150,
  },
  canvasProps: {
    type: null,
    default: null,
  },
})

const emit = defineEmits(['select', 'loaded'])

// Template ref for the original's `this.$refs.canvas`.
const canvas = ref<HTMLCanvasElement | null>(null)

// The original's root-level custom option `chart: null` (a non-reactive
// instance field) → closure let (Dock/ToastMessage precedent).
let chart: Chart | null = null

// Use deep watch to enable triggering watch for changes within structure
// otherwise the entire data object needs to be replaced to trigger watch
watch(() => props.data, () => {
  reinit()
}, { deep: true })

watch(() => props.type, () => {
  reinit()
})

watch(() => props.options, () => {
  reinit()
})

function initChart() {
  import('chart.js/auto').then((ChartModule) => {
    if (chart) {
      chart.destroy()
      chart = null
    }

    if (ChartModule && ChartModule.default) {
      // eslint-disable-next-line new-cap -- interop: chart.js ESM default export is lowercase 'default' by spec
      chart = new ChartModule.default(canvas.value!, {
        type: props.type as keyof ChartTypeRegistry,
        data: props.data,
        options: props.options,
        plugins: props.plugins,
      })
    }

    emit('loaded', chart)
  })
}

// Original quirk: `this.$canvas` is defined nowhere (not a BaseComponent
// member, prop, or Vue global — grep-verified) → getCanvas() always returned
// undefined. Kept for API parity.
function getCanvas() {
  return undefined
}

function getChart() {
  return chart
}

function getBase64Image() {
  return chart!.toBase64Image()
}

function refresh() {
  if (chart) {
    chart.update()
  }
}

function reinit() {
  initChart()
}

function onCanvasClick(event: MouseEvent) {
  if (chart) {
    const element = chart.getElementsAtEventForMode(event, 'nearest', { intersect: true }, false)
    const dataset = chart.getElementsAtEventForMode(event, 'dataset', { intersect: true }, false)

    if (element && element[0] && dataset) {
      emit('select', { originalEvent: event, element: element[0], dataset })
    }
  }
}

// Latent: chart.js v4 removed generateLegend() (a v3 API) → calling this on a
// live chart throws. Kept for API parity (TODO(phase-3)).
function generateLegend() {
  if (chart) {
    return (chart as Chart & { generateLegend: () => unknown }).generateLegend()
  }
}

// Public surface via the facade `exposed:` channel (never defineExpose — the
// composable assigns instance.exposed = hostInstance, so template refs and the
// $pcChart inject channel see this). The four ChartMethods declared in
// Chart.d.ts (refresh/reinit/generateLegend/getChart) PLUS getCanvas/
// getBase64Image, which were Options-API-public (ref-reachable) in the
// original but undocumented. ChartStyle reads no instance members, so
// `exposed` carries only the public-method surface. initChart/onCanvasClick
// stay internal (template/internal callers only).
const exposed: Record<string, unknown> = {
  refresh,
  reinit,
  generateLegend,
  getChart,
  getCanvas,
  getBase64Image,
}

const base = useBaseComponent(props, {
  style: ChartStyle,
  exposed,
})

// Provide $pcChart and $parentInstance (mirroring BaseChart's provide topology)
provide('$pcChart', base.hostInstance)
provide('$parentInstance', base.hostInstance)

onMounted(() => {
  initChart()
})

onBeforeUnmount(() => {
  if (chart) {
    chart.destroy()
    chart = null
  }
})
</script>

<template>
  <div :class="base.cx('root')" :style="base.sx('root')" v-bind="base.ptmi('root')">
    <canvas ref="canvas" :width="width" :height="height" v-bind="{ ...canvasProps, ...base.ptm('canvas') }" @click="onCanvasClick($event)" />
  </div>
</template>
