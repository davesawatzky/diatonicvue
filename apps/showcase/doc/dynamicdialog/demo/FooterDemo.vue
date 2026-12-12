<script setup lang="ts">
import { inject } from 'vue'

const dialogRef = inject('dialogRef')

function closeDialog(e) {
  dialogRef.value.close(e)
}
</script>

<template>
  <Button type="button" label="Cancel" icon="pi pi-times" autofocus @click="closeDialog({ buttonType: 'Cancel' })" />
</template>
