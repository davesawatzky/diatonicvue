<script setup lang="ts">
import { useDialog } from 'diatonicvue/usedialog'
import { inject, onMounted, ref } from 'vue'
import { ProductService } from '@/service/ProductService'
import InfoDemo from './InfoDemo.vue'

const dialog = useDialog()

const dialogRef = inject<any>('dialogRef')

const products = ref<any>(null)

function selectProduct(data: any) {
  dialogRef.value.close(data)
}
function showInfo() {
  dialog.open(InfoDemo, {
    props: {
      header: 'Information',
      modal: true,
      dismissableMask: true,
    },
    data: {
      totalProducts: products.value ? products.value.length : 0,
    },
  })
}

onMounted(() => {
  ProductService.getProductsSmall().then(data => products.value = data.slice(0, 5))
})
</script>

<template>
  <div>
    <div class="flex justify-end mt-1 mb-4">
      <Button icon="pi pi-external-link" label="Nested Dialog" outlined severity="success" @click="showInfo" />
    </div>
    <DataTable :value="products">
      <Column field="code" header="Code" />
      <Column field="name" header="Name" />
      <Column header="Image">
        <template #body="slotProps">
          <img :src="`https://primefaces.org/cdn/primevue/images/product/${slotProps.data.image}`" :alt="slotProps.data.name" class="w-16">
        </template>
      </Column>
      <Column field="category" header="Category" />
      <Column field="quantity" header="Quantity" />
      <Column style="width: 5rem">
        <template #body="slotProps">
          <Button type="button" icon="pi pi-plus" text rounded @click="selectProduct(slotProps.data)" />
        </template>
      </Column>
    </DataTable>
  </div>
</template>
