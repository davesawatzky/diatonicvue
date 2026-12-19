<script setup lang="ts">
import type { Product } from '@/service/ProductService'
import { onMounted, ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'
import { ProductService } from '@/service/ProductService'

const products = ref<Product[]>([])
const docs = ref([
  {
    data: getPTOptions('OrderList'),
    key: 'OrderList',
  },
])

onMounted(() => {
  ProductService.getProductsSmall().then(data => products.value = data)
})
</script>

<template>
  <DocPTViewer :docs="docs">
    <OrderList v-model="products" data-key="id" breakpoint="575px" pt:pcList:root="w-full sm:w-56">
      <template #option="{ option }">
        {{ option.name }}
      </template>
    </OrderList>
  </DocPTViewer>
</template>
