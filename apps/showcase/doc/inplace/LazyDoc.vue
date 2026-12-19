<script setup lang="ts">
import type { Product } from '@/service/ProductService'
import { ref } from 'vue'
import { ProductService } from '@/service/ProductService'

const products = ref<Product[]>([])
const code = ref({
  basic: `
<Inplace @open="loadData">
    <template #display> View Data </template>
    <template #content>
        <DataTable :value="products">
            <Column field="code" header="Code"></Column>
            <Column field="name" header="Name"></Column>
            <Column field="category" header="Category"></Column>
            <Column field="quantity" header="Quantity"></Column>
        </DataTable>
    </template>
</Inplace>
`,
  options: `
<template>
    <div class="card">
        <Inplace @open="loadData">
            <template #display> View Data </template>
            <template #content>
                <DataTable :value="products">
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                    <Column field="category" header="Category"></Column>
                    <Column field="quantity" header="Quantity"></Column>
                </DataTable>
            </template>
        </Inplace>
    </div>
</template>

<script>
import {ProductService} from '@/service/ProductService';

export default {
    data() {
        return {
            products: null
        }
    },
    methods: {
        loadData() {
            ProductService.getProductsMini().then((data) => (this.products = data));
        }
    }
}
<\/script>
`,
  composition: `
<template>
    <div class="card">
        <Inplace @open="loadData">
            <template #display> View Data </template>
            <template #content>
                <DataTable :value="products">
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                    <Column field="category" header="Category"></Column>
                    <Column field="quantity" header="Quantity"></Column>
                </DataTable>
            </template>
        </Inplace>
    </div>
</template>

<script setup>
import { ref } from "vue";
import {ProductService} from "@/service/ProductService";


const products = ref();
const loadData = () => {
    ProductService.getProductsMini().then((data) => (products.value = data));
}
<\/script>
`,
})

function loadData() {
  ProductService.getProductsMini().then(data => products.value = data)
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The <i>open</i> event is used to initialize the content such as loading data in a lazy manner.</p>
  </DocSectionText>
  <div class="card">
    <Inplace @open="loadData">
      <template #display>
        View Data
      </template>
      <template #content>
        <DataTable :value="products">
          <Column field="code" header="Code" />
          <Column field="name" header="Name" />
          <Column field="category" header="Category" />
          <Column field="quantity" header="Quantity" />
        </DataTable>
      </template>
    </Inplace>
  </div>
  <DocSectionCode :code="code" :service="['ProductService']" />
</template>
