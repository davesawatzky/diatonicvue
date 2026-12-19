<script setup lang="ts">
import type { Product } from '@/service/ProductService'
import { onMounted, ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'
import { ProductService } from '@/service/ProductService'

const products = ref<Product[]>([])
const docs = ref([
  {
    data: getPTOptions('DataTable'),
    key: 'DataTable',
  },
  {
    data: getPTOptions('Column'),
    key: 'Column',
  },
])

onMounted(() => {
  ProductService.getProductsMini().then(data => products.value = data)
})
</script>

<template>
  <DocPTViewer :docs="docs">
    <DataTable :value="products" table-style="min-width: 50rem">
      <Column field="code" header="Code" />
      <Column field="name" header="Name" />
      <Column field="category" header="Category" />
      <Column field="quantity" header="Quantity" />
    </DataTable>
  </DocPTViewer>
</template>
