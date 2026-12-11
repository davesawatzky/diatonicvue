<script>
import { getPTOptions } from '@/components/doc/helpers'
import { ProductService } from '@/service/ProductService'

export default {
  data() {
    return {
      products: null,
      docs: [
        {
          data: getPTOptions('DataTable'),
          key: 'DataTable',
        },
        {
          data: getPTOptions('Column'),
          key: 'Column',
        },
      ],
    }
  },
  mounted() {
    ProductService.getProductsMini().then(data => (this.products = data))
  },
}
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
