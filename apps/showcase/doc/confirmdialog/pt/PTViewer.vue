<script setup lang="ts">
import { useConfirm } from 'diatonicvue/useconfirm'
import { useToast } from 'diatonicvue/usetoast'
import { onMounted, ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const confirm = useConfirm()
const toast = useToast()

const docs = ref([
  {
    data: getPTOptions('ConfirmDialog'),
    key: 'ConfirmDialog',
  },
])

onMounted(() => {
  confirm.require({
    group: 'ptviewer',
    appendTo: '#doc-ptviewer',
    modal: false,
    message: 'Are you sure you want to proceed?',
    header: 'Confirmation',
    icon: 'di di-exclamation-triangle',
    rejectProps: {
      label: 'Cancel',
      severity: 'secondary',
      outlined: true,
    },
    acceptProps: {
      label: 'Save',
    },
    accept: () => {
      toast.add({
        severity: 'info',
        summary: 'Confirmed',
        detail: 'You have accepted',
        life: 3000,
      })
    },
    reject: () => {
      toast.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'You have rejected',
        life: 3000,
      })
    },
  })
})
</script>

<template>
  <DocPTViewer :docs="docs">
    <ConfirmDialog group="ptviewer" pt:mask="relative!" class="my-auto!" />
  </DocPTViewer>
</template>
