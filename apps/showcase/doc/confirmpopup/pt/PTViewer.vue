<script setup lang="ts">
import { useConfirm } from 'diatonicvue/useconfirm'
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const confirm = useConfirm()
const toast = useToast()

const docs = ref([
  {
    data: getPTOptions('ConfirmPopup'),
    key: 'ConfirmPopup',
  },
])

function confirm1(event: MouseEvent) {
  confirm.require({
    target: event.currentTarget as HTMLElement,
    message: 'Are you sure you want to proceed?',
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
}
</script>

<template>
  <DocPTViewer :docs="docs">
    <ConfirmPopup group="ptviewer" />
    <Button label="Open Popup" outlined @click="confirm1($event)" />
  </DocPTViewer>
</template>
