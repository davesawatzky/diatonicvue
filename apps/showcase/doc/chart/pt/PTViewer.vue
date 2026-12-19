<script setup lang="ts">
import type { ChartData, ChartOptions } from 'chart.js'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import EventBus from '@/app/AppEventBus'
import { getPTOptions } from '@/components/doc/helpers'

const chartData = ref<ChartData<'bar'> | undefined>(undefined)
const chartOptions = ref<ChartOptions<'bar'> | undefined>(undefined)
const docs = ref([
  {
    data: getPTOptions('Chart'),
    key: 'Chart',
  },
])

let redrawListener: (() => void) | null = null

function setChartData() {
  return {
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    datasets: [
      {
        label: 'Sales',
        data: [540, 325, 702, 620],
        backgroundColor: [
          'rgba(249, 115, 22, 0.2)',
          'rgba(6, 182, 212, 0.2)',
          'rgb(107, 114, 128, 0.2)',
          'rgba(139, 92, 246, 0.2)',
        ],
        borderColor: [
          'rgb(249, 115, 22)',
          'rgb(6, 182, 212)',
          'rgb(107, 114, 128)',
          'rgb(139, 92, 246)',
        ],
        borderWidth: 1,
      },
    ],
  }
}
function setChartOptions() {
  const documentStyle = getComputedStyle(document.documentElement)
  const textColor = documentStyle.getPropertyValue('--p-text-color')
  const textColorSecondary = documentStyle.getPropertyValue('--p-text-muted-color')
  const surfaceBorder = documentStyle.getPropertyValue('--p-content-border-color')
  return {
    plugins: {
      legend: {
        labels: {
          color: textColor,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: textColorSecondary,
        },
        grid: {
          color: surfaceBorder,
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: textColorSecondary,
        },
        grid: {
          color: surfaceBorder,
        },
      },
    },
  }
}

onBeforeUnmount(() => {
  EventBus.off('dark-mode-toggle-complete', redrawListener!)
  EventBus.off('theme-palette-change', redrawListener!)
})
onMounted(() => {
  chartData.value = setChartData()
  chartOptions.value = setChartOptions()
  redrawListener = () => {
    chartOptions.value = setChartOptions()
  }
  EventBus.on('theme-palette-change', redrawListener)
  EventBus.on('dark-mode-toggle-complete', redrawListener)
})
</script>

<template>
  <DocPTViewer :docs="docs">
    <Chart type="bar" :data="chartData" :options="chartOptions" />
  </DocPTViewer>
</template>
