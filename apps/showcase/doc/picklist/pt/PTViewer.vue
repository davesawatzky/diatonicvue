<script setup lang="ts">
import type { Product } from '@/service/ProductService'
import { onMounted, ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'
import { ProductService } from '@/service/ProductService'

const products = ref<Product[][]>([])
const docs = ref([
  {
    data: getPTOptions('PickList'),
    key: 'PickList',
  },
])

onMounted(() => {
  ProductService.getProductsSmall().then(data => products.value = [data, []])
})
</script>

<template>
  <DocPTViewer :docs="docs">
    <PickList v-model="products" data-key="id" breakpoint="1400px" class="w-full">
      <template #option="{ option }">
        {{ option.name }}
      </template>
    </PickList>
  </DocPTViewer>
</template>
