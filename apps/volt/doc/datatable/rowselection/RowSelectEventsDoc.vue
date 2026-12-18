<script setup lang="ts">
import type { DataTableRowSelectEvent, DataTableRowUnselectEvent } from 'diatonicvue/datatable'
import type { Product } from '~/service/ProductService'
import Column from 'diatonicvue/column'
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'
import DataTable from '@/volt/DataTable.vue'
import { ProductService } from '~/service/ProductService'

const products = ref<Product[] | null>(null)
const selectedProduct = ref(null)
const toast = useToast()

function onRowSelect(event: DataTableRowSelectEvent) {
  toast.add({
    severity: 'info',
    summary: 'Product Selected',
    detail: `Name: ${event.data.name}`,
    life: 3000,
  })
}

function onRowUnselect(event: DataTableRowUnselectEvent) {
  toast.add({
    severity: 'warn',
    summary: 'Product Unselected',
    detail: `Name: ${event.data.name}`,
    life: 3000,
  })
}

function loadDemoData() {
  ProductService.getProductsMini().then(data => (products.value = data))
}

const code = ref(`
<template>
    <div class="card">
        <DataTable v-model:selection="selectedProduct" :value="products" selectionMode="single" dataKey="id" :metaKeySelection="false" @rowSelect="onRowSelect" @rowUnselect="onRowUnselect" pt:table="min-w-200">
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
import { useToast } from 'diatonicvue/usetoast';
import { ref, onMounted } from 'vue';

const products = ref(null);
const selectedProduct = ref(null);
const toast = useToast();

const onRowSelect = (event) => {
    toast.add({ severity: 'info', summary: 'Product Selected', detail: 'Name: ' + event.data.name, life: 3000 });
};

const onRowUnselect = (event) => {
    toast.add({ severity: 'warn', summary: 'Product Unselected', detail: 'Name: ' + event.data.name, life: 3000 });
};

onMounted(() => {
    ProductService.getProductsMini().then((data) => (products.value = data));
});
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>DataTable provides <i>row-select</i> and <i>row-unselect</i> events to listen selection events.</p>
  </DocSectionText>
  <DeferredDemo @load="loadDemoData">
    <div class="card">
      <DataTable v-model:selection="selectedProduct" :value="products" selection-mode="single" data-key="id" :meta-key-selection="false" pt:table="min-w-200" @row-select="onRowSelect" @row-unselect="onRowUnselect">
        <Column field="code" header="Code" />
        <Column field="name" header="Name" />
        <Column field="category" header="Category" />
        <Column field="quantity" header="Quantity" />
      </DataTable>
    </div>
  </DeferredDemo>
  <DocSectionCode :code="code" />
</template>
