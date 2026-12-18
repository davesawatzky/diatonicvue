<script setup lang="ts">
import { inject } from 'vue'

const dialogRef = inject<any>('dialogRef')

function closeDialog(e: any) {
  dialogRef.value.close(e)
}
</script>

<template>
  <Button type="button" label="Cancel" icon="di di-times" autofocus @click="closeDialog({ buttonType: 'Cancel' })" />
</template>
