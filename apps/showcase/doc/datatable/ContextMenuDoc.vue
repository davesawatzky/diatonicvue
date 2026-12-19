<script setup lang="ts">
import type ContextMenu from 'diatonicvue/contextmenu'
import type { DataTableRowContextMenuEvent } from 'diatonicvue/datatable'
import type { Product } from '@/service/ProductService'
import { useToast } from 'diatonicvue/usetoast'
import { ref, useTemplateRef } from 'vue'
import { ProductService } from '@/service/ProductService'

const toast = useToast()

const products = ref<Product[]>([])
const selectedProduct = ref<Product | null>(null)
const menuModel = ref([
  {
    label: 'View',
    icon: 'di di-fw di-search',
    command: () => selectedProduct.value && viewProduct(selectedProduct.value),
  },
  {
    label: 'Delete',
    icon: 'di di-fw di-times',
    command: () => selectedProduct.value && deleteProduct(selectedProduct.value),
  },
])
const code = ref({
  basic: `
<ContextMenu ref="cm" :model="menuModel" @hide="selectedProduct = null" />
<DataTable v-model:contextMenuSelection="selectedProduct" :value="products" contextMenu
        @row-contextmenu="onRowContextMenu" tableStyle="min-width: 50rem">
    <Column field="code" header="Code"></Column>
    <Column field="name" header="Name"></Column>
    <Column field="category" header="Category"></Column>
    <Column field="price" header="Price">
        <template #body="slotProps">
            {{ formatCurrency(slotProps.data.price) }}
        </template>
    </Column>
</DataTable>
`,
  options: `
<template>
    <div class="card">
        <ContextMenu ref="cm" :model="menuModel" @hide="selectedProduct = null" />
        <DataTable :value="products" contextMenu v-model:contextMenuSelection="selectedProduct"
                @rowContextmenu="onRowContextMenu" tableStyle="min-width: 50rem">
            <Column field="code" header="Code"></Column>
            <Column field="name" header="Name"></Column>
            <Column field="category" header="Category"></Column>
            <Column field="price" header="Price">
                <template #body="slotProps">
                    {{formatCurrency(slotProps.data.price)}}
            </template>
            </Column>
        </DataTable>
        <Toast />
    </div>
</template>

<script>
import { ProductService } from '@/service/ProductService';

export default {
    data() {
        return {
            products: null,
            selectedProduct: null,
            menuModel: [
                {label: 'View', icon: 'di di-fw di-search', command: () => this.viewProduct(this.selectedProduct)},
                {label: 'Delete', icon: 'di di-fw di-times', command: () => this.deleteProduct(this.selectedProduct)}
            ]
        }
    },
    mounted() {
        ProductService.getProductsMini().then((data) => (this.products = data));
    },
    methods: {
        onRowContextMenu(event) {
            this.$refs.cm.show(event.originalEvent);
        },
        viewProduct(product) {
            this.$toast.add({severity: 'info', summary: 'Product Selected', detail: product.name, life: 3000});
        },
        deleteProduct(product) {
            this.products = this.products.filter((p) => p.id !== product.id);
            this.$toast.add({severity: 'error', summary: 'Product Deleted', detail: product.name, life: 3000});
            this.selectedProduct = null;
        },
        formatCurrency(value) {
            return value.toLocaleString('en-US', {style: 'currency', currency: 'USD'});
        }
    }
}
<\/script>

`,
  composition: `
<template>
    <div class="card">
        <ContextMenu ref="cm" :model="menuModel" @hide="selectedProduct = null" />
        <DataTable :value="products" contextMenu v-model:contextMenuSelection="selectedProduct"
                @rowContextmenu="onRowContextMenu" tableStyle="min-width: 50rem">
            <Column field="code" header="Code"></Column>
            <Column field="name" header="Name"></Column>
            <Column field="category" header="Category"></Column>
            <Column field="price" header="Price">
                <template #body="slotProps">
                    {{formatCurrency(slotProps.data.price)}}
                </template>
                </Column>
        </DataTable>
        <Toast />
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useToast } from 'diatonicvue/usetoast';
import { ProductService } from '@/service/ProductService';

onMounted(() => {
    ProductService.getProductsMini().then((data) => (products.value = data));
});

const cm = ref();
const toast = useToast();
const products = ref();
const selectedProduct = ref();
const menuModel = ref([
    {label: 'View', icon: 'di di-fw di-search', command: () => viewProduct(selectedProduct)},
    {label: 'Delete', icon: 'di di-fw di-times', command: () => deleteProduct(selectedProduct)}
]);
const onRowContextMenu = (event) => {
    cm.value.show(event.originalEvent);
};
const viewProduct = (product) => {
    toast.add({severity: 'info', summary: 'Product Selected', detail: product.value.name, life: 3000});
};
const deleteProduct = (product) => {
    products.value = products.value.filter((p) => p.id !== product.value.id);
    toast.add({severity: 'error', summary: 'Product Deleted', detail: product.value.name, life: 3000});
    selectedProduct.value = null;
};
const formatCurrency = (value) => {
    return value.toLocaleString('en-US', {style: 'currency', currency: 'USD'});
};

<\/script>
`,
  data: `
/* ProductService */
{
    id: '1000',
    code: 'f230fh0g3',
    name: 'Bamboo Watch',
    description: 'Product Description',
    image: 'bamboo-watch.jpg',
    price: 65,
    category: 'Accessories',
    quantity: 24,
    inventoryStatus: 'INSTOCK',
    rating: 5
},
...`,
})
const cm = useTemplateRef<InstanceType<typeof ContextMenu>>('cm')

function loadDemoData() {
  ProductService.getProductsMini().then(data => products.value = data)
}
function onRowContextMenu(event: DataTableRowContextMenuEvent) {
  cm.value?.show(event.originalEvent)
}
function viewProduct(product: Product) {
  toast.add({
    severity: 'info',
    summary: 'Product Selected',
    detail: product.name,
    life: 3000,
  })
}
function deleteProduct(product: Product) {
  products.value = products.value.filter(p => p.id !== product.id)
  toast.add({
    severity: 'error',
    summary: 'Product Deleted',
    detail: product.name,
    life: 3000,
  })
  selectedProduct.value = null
}
function formatCurrency(value: number) {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  })
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      DataTable has exclusive integration with ContextMenu using the <i>contextMenu</i> event to open a menu on right click along with <i>contextMenuSelection</i> property and <i>row-contextmenu</i> event to control the selection via the menu.
    </p>
  </DocSectionText>
  <DeferredDemo @load="loadDemoData">
    <div class="card">
      <ContextMenu ref="cm" :model="menuModel" @hide="selectedProduct = null" />
      <DataTable v-model:context-menu-selection="selectedProduct" :value="products" context-menu table-style="min-width: 50rem" @row-contextmenu="onRowContextMenu">
        <Column field="code" header="Code" />
        <Column field="name" header="Name" />
        <Column field="category" header="Category" />
        <Column field="price" header="Price">
          <template #body="slotProps">
            {{ formatCurrency(slotProps.data.price) }}
          </template>
        </Column>
      </DataTable>
    </div>
  </DeferredDemo>
  <DocSectionCode :code="code" :service="['ProductService']" />
</template>
