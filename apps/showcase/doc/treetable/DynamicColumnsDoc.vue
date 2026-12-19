<script setup lang="ts">
import type { TreeNode } from 'diatonicvue/treenode'
import { ref } from 'vue'
import { NodeService } from '@/service/NodeService'

const nodes = ref<TreeNode[]>([])
const columns = ref<Array<{ field: string, header: string, expander?: boolean }>>([])
const code = ref({
  basic: `
<TreeTable :value="nodes" tableStyle="min-width: 50rem">
    <Column v-for="col of columns" :key="col.field" :field="col.field" :header="col.header" :expander="col.expander"></Column>
</TreeTable>
`,
  options: `
<template>
    <div class="card">
        <TreeTable :value="nodes" tableStyle="min-width: 50rem">
            <Column v-for="col of columns" :key="col.field" :field="col.field" :header="col.header" :expander="col.expander"></Column>
        </TreeTable>
    </div>
</template>

<script>
import { NodeService } from '@/service/NodeService';

export default {
    data() {
        return {
            nodes: null,
            columns: null
        }
    },
    created() {
        this.columns = [
            { field: 'name', header: 'Name', expander: true },
            { field: 'size', header: 'Size' },
            { field: 'type', header: 'Type' }
        ];
    },
    mounted() {
        NodeService.getTreeTableNodes().then((data) => (this.nodes = data));
    }
}
<\/script>
`,
  composition: `
<template>
    <div class="card">
        <TreeTable :value="nodes" tableStyle="min-width: 50rem">
            <Column v-for="col of columns" :key="col.field" :field="col.field" :header="col.header" :expander="col.expander"></Column>
        </TreeTable>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { NodeService } from '@/service/NodeService';

onMounted(() => {
    NodeService.getTreeTableNodes().then((data) => (nodes.value = data));
});

const nodes = ref();
const columns = ref([
    { field: 'name', header: 'Name', expander: true },
    { field: 'size', header: 'Size' },
    { field: 'type', header: 'Type' }
]);
<\/script>
`,
  data: `
{
    key: '0',
    label: 'Documents',
    data: 'Documents Folder',
    icon: 'di di-fw di-inbox',
    children: [
        {
            key: '0-0',
            label: 'Work',
            data: 'Work Folder',
            icon: 'di di-fw di-cog',
            children: [
                { key: '0-0-0', label: 'Expenses.doc', icon: 'di di-fw di-file', data: 'Expenses Document' },
                { key: '0-0-1', label: 'Resume.doc', icon: 'di di-fw di-file', data: 'Resume Document' }
            ]
        },
        {
            key: '0-1',
            label: 'Home',
            data: 'Home Folder',
            icon: 'di di-fw di-home',
            children: [{ key: '0-1-0', label: 'Invoices.txt', icon: 'di di-fw di-file', data: 'Invoices for this month' }]
        }
    ]
},
...
`,
})

function loadDemoData() {
  NodeService.getTreeTableNodes().then(data => nodes.value = data)
}

columns.value = [
  {
    field: 'name',
    header: 'Name',
    expander: true,
  },
  {
    field: 'size',
    header: 'Size',
  },
  {
    field: 'type',
    header: 'Type',
  },
]
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Columns can be created programmatically.</p>
  </DocSectionText>
  <DeferredDemo @load="loadDemoData">
    <div class="card">
      <TreeTable :value="nodes" table-style="min-width: 50rem">
        <Column v-for="col of columns" :key="col.field" :field="col.field" :header="col.header" :expander="col.expander" />
      </TreeTable>
    </div>
  </DeferredDemo>
  <DocSectionCode :code="code" :service="['NodeService']" />
</template>
