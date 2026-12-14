<script setup lang="ts">
import { inject, onMounted, ref } from 'vue'

const dialogRef = inject<any>('dialogRef')

const totalProducts = ref(0)

function closeDialog() {
  dialogRef.value.close()
}

onMounted(() => {
  totalProducts.value = dialogRef.value.data.totalProducts
})
</script>

<template>
  <div>
    <p>
      There are <strong>{{ totalProducts }}</strong> products in total in this list.
    </p>
    <div class="flex justify-end">
      <Button autofocus type="button" label="Close" @click="closeDialog" />
    </div>
  </div>
</template>
