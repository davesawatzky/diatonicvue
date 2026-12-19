<script setup lang="ts">
import type { TreeNode } from 'diatonicvue/treenode'
import { ref } from 'vue'
import { NodeService } from '@/service/NodeService'

const nodes = ref<TreeNode[]>([])
const size = ref({
  label: 'Normal',
  value: 'normal',
})
const sizeOptions = ref([
  {
    label: 'Small',
    value: 'small',
  },
  {
    label: 'Normal',
    value: 'normal',
  },
  {
    label: 'Large',
    value: 'large',
  },
])
const code = ref({
  basic: `
<TreeTable :value="nodes" :size="size.value" tableStyle="min-width: 50rem">
    <Column field="name" header="Name" expander style="width: 34%"></Column>
    <Column field="size" header="Size" style="width: 33%"></Column>
    <Column field="type" header="Type" style="width: 33%"></Column>
</TreeTable>
`,
  options: `
<template>
    <div class="card">
        <TreeTable :value="nodes" :size="size.value" tableStyle="min-width: 50rem">
            <Column field="name" header="Name" expander style="width: 34%"></Column>
            <Column field="size" header="Size" style="width: 33%"></Column>
            <Column field="type" header="Type" style="width: 33%"></Column>
        </TreeTable>
    </div>
</template>

<script>
import { NodeService } from '@/service/NodeService';

export default {
    data() {
        return {
            nodes: null,
            size: { label: 'Normal', value: 'normal' },
            sizeOptions: [
                { label: 'Small', value: 'small', class: 'sm' },
                { label: 'Normal', value: 'normal' },
                { label: 'Large', value: 'large', class: 'lg' }
            ]
        }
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
        <TreeTable :value="nodes" :size="size.value" tableStyle="min-width: 50rem">
            <Column field="name" header="Name" expander style="width: 34%"></Column>
            <Column field="size" header="Size" style="width: 33%"></Column>
            <Column field="type" header="Type" style="width: 33%"></Column>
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
const size = ref({ label: 'Normal', value: 'normal' });
const sizeOptions = ref([
    { label: 'Small', value: 'small', class: 'sm' },
    { label: 'Normal', value: 'normal' },
    { label: 'Large', value: 'large', class: 'lg' }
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
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>In addition to a regular table, alternatives with alternative sizes are available.</p>
  </DocSectionText>
  <DeferredDemo @load="loadDemoData">
    <div class="card">
      <div class="flex justify-center mb-6">
        <SelectButton v-model="size" :options="sizeOptions" option-label="label" data-key="label" />
      </div>
      <TreeTable :value="nodes" :size="size.value" table-style="min-width: 50rem">
        <Column field="name" header="Name" expander style="width: 34%" />
        <Column field="size" header="Size" style="width: 33%" />
        <Column field="type" header="Type" style="width: 33%" />
      </TreeTable>
    </div>
  </DeferredDemo>
  <DocSectionCode :code="code" :service="['NodeService']" />
</template>
