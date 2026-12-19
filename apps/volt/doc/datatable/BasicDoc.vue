<script setup lang="ts">
import type { Product } from '~/service/ProductService'
import Column from 'diatonicvue/column'
import { ref } from 'vue'
import DataTable from '@/volt/DataTable.vue'
import { ProductService } from '~/service/ProductService'

const products = ref<Product[] | null>(null)

function loadDemoData() {
  ProductService.getProductsMini().then(data => (products.value = data))
}

const code = ref(`
<template>
    <div class="card">
        <DataTable :value="products" pt:table="min-w-200">
            <Column field="code" header="Code"></Column>
            <Column field="name" header="Name"></Column>
            <Column field="category" header="Category"></Column>
            <Column field="quantity" header="Quantity"></Column>
        </DataTable>
    </div>
</template>

<script setup lang="ts">
import { ProductService } from '@/service/ProductService';
import DataTable from '@/volt/DataTable.vue';
import Column from 'diatonicvue/column';
import { ref, onMounted } from 'vue';

const products = ref(null);

onMounted(() => {
    ProductService.getProductsMini().then((data) => (products.value = data));
});
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>DataTable requires a <i>value</i> as data to display and <i>Column</i> components as children for the representation.</p>
  </DocSectionText>
  <DeferredDemo @load="loadDemoData">
    <div class="card">
      <DataTable :value="products" pt:table="min-w-200">
        <Column field="code" header="Code" />
        <Column field="name" header="Name" />
        <Column field="category" header="Category" />
        <Column field="quantity" header="Quantity" />
      </DataTable>
    </div>
  </DeferredDemo>
  <DocSectionCode :code="code" />
</template>
