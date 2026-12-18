<script setup lang="ts">
import { ref } from 'vue'
import SelectButton from '@/volt/SelectButton.vue'
import ToggleSwitch from '@/volt/ToggleSwitch.vue'

const mode = ref(0)
const options = ref([
  { label: 'General', value: 0 },
  { label: 'Focus', value: 1 },
])
const settings = ref([
  {
    label: 'Sound',
    icon: 'di di-volume-down',
    value: [false, true],
  },
  {
    label: 'WiFi',
    icon: 'di di-wifi',
    value: [true, false],
  },
  {
    label: 'Dark Mode',
    icon: 'di di-moon',
    value: [false, false],
  },
  {
    label: 'Location',
    icon: 'di di-map-marker',
    value: [true, false],
  },
  {
    label: 'Privacy',
    icon: 'di di-shield',
    value: [true, true],
  },
  {
    label: 'Auto Update',
    icon: 'di di-refresh',
    value: [false, true],
  },
])
</script>

<template>
  <div class="p-6 shadow-lg border border-transparent dark:border-surface-800 bg-surface-0 dark:bg-surface-900">
    <span class="block font-medium text-surface-900 dark:text-surface-0 mb-3">User Profiles</span>
    <SelectButton v-model="mode" :options="options" option-label="label" option-value="value" size="small" class="w-full" />
    <ul class="flex flex-col gap-2 mt-4">
      <li v-for="setting in settings" :key="setting.label" class="flex items-center gap-2">
        <i class="text-muted-color" :class="[setting.icon]" />
        <span class="text-color">{{ setting.label }}</span>
        <ToggleSwitch v-model="setting.value[mode]" class="ms-auto" />
      </li>
    </ul>
  </div>
</template>
