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
        <DataTable :value="products" sortMode="multiple" pt:table="min-w-200">
            <Column field="code" header="Code" sortable style="width: 25%"></Column>
            <Column field="name" header="Name" sortable style="width: 25%"></Column>
            <Column field="category" header="Category" sortable style="width: 25%"></Column>
            <Column field="quantity" header="Quantity" sortable style="width: 25%"></Column>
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
    <p>Multiple columns can be sorted by defining <i>sortMode</i> as <i>multiple</i>. This mode requires metaKey (e.g. <i>⌘</i>) to be pressed when clicking a header.</p>
  </DocSectionText>
  <DeferredDemo @load="loadDemoData">
    <div class="card">
      <DataTable :value="products" sort-mode="multiple" pt:table="min-w-200">
        <Column field="code" header="Code" sortable style="width: 25%" />
        <Column field="name" header="Name" sortable style="width: 25%" />
        <Column field="category" header="Category" sortable style="width: 25%" />
        <Column field="quantity" header="Quantity" sortable style="width: 25%" />
      </DataTable>
    </div>
  </DeferredDemo>
  <DocSectionCode :code="code" />
</template>
