<script setup lang="ts">
import type { DynamicDialogInstance } from 'diatonicvue/dynamicdialogoptions'
import type { Ref } from 'vue'
import { inject } from 'vue'

const dialogRef = inject<Ref<DynamicDialogInstance>>('dialogRef')

function closeDialog(e: { buttonType: string }) {
  dialogRef?.value.close(e)
}
</script>

<template>
  <Button type="button" label="Cancel" icon="di di-times" autofocus @click="closeDialog({ buttonType: 'Cancel' })" />
</template>
