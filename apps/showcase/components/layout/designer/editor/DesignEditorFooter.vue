<script setup lang="ts">
import { useToast } from 'diatonicvue/usetoast'
import { useAppState } from '@/composables/useAppState'
import { useDesignerService } from '@/composables/useDesignerService'

const appState = useAppState()
const toast = useToast()

const designerService = useDesignerService()

function download() {
  designerService.downloadTheme({
    t_key: appState.designer.theme.key,
    t_name: appState.designer.theme.name,
  })
}
function apply() {
  designerService.applyTheme(appState.designer.theme)
  toast.add({
    severity: 'success',
    summary: 'Success',
    detail: 'Theme saved',
    life: 3000,
  })
}
</script>

<template>
  <div class="flex justify-end gap-2">
    <button type="button" icon="di di-download" class="btn-design-outlined" @click="download">
      Download
    </button>
    <button type="button" icon="di di-download" class="btn-design" :disabled="$appState.designer.theme.origin !== 'web'" @click="apply">
      Apply
    </button>
  </div>
</template>
