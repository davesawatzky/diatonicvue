<script setup lang="ts">
import type { Product } from '~/service/ProductService'
import Column from 'diatonicvue/column'
import { ref } from 'vue'
import Button from '@/volt/Button.vue'
import DataTable from '@/volt/DataTable.vue'
import { ProductService } from '~/service/ProductService'

const products = ref<Product[] | null>(null)
const dt = ref()
function exportCSV() {
  dt.value.exportCSV()
}

function loadDemoData() {
  ProductService.getProductsMini().then(data => (products.value = data))
}

const code = ref(`
<template>
    <div class="card">
        <DataTable ref="dt" :value="products" pt:table="min-w-200">
            <template #header>
                <div class="text-end pb-4">
                    <Button icon="di di-external-link" label="Export" @click="exportCSV()" />
                </div>
            </template>
            <Column field="code" header="Code" exportHeader="Product Code"></Column>
            <Column field="name" header="Name"></Column>
            <Column field="category" header="Category"></Column>
            <Column field="quantity" header="Quantity"></Column>
        </DataTable>
    </div>
</template>

<script setup lang="ts">
import { ProductService } from '@/service/ProductService';
import Button from '@/volt/Button.vue';
import DataTable from '@/volt/DataTable.vue';
import Column from 'diatonicvue/column';
import { ref, onMounted } from 'vue';

const products = ref(null);
const dt = ref();
const exportCSV = () => {
    dt.value.exportCSV();
};

onMounted(() => {
    ProductService.getProductsMini().then((data) => (products.value = data));
});
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>DataTable can export its data to CSV format.</p>
  </DocSectionText>
  <DeferredDemo @load="loadDemoData">
    <div class="card">
      <DataTable ref="dt" :value="products" pt:table="min-w-200">
        <template #header>
          <div class="text-end pb-4">
            <Button icon="di di-external-link" label="Export" @click="exportCSV()" />
          </div>
        </template>
        <Column field="code" header="Code" export-header="Product Code" />
        <Column field="name" header="Name" />
        <Column field="category" header="Category" />
        <Column field="quantity" header="Quantity" />
      </DataTable>
    </div>
  </DeferredDemo>
  <DocSectionCode :code="code" />
</template>
