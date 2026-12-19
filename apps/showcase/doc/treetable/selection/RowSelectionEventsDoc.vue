<script setup lang="ts">
import type { TreeNode } from 'diatonicvue/treenode'
import type { TreeTableSelectionKeys } from 'diatonicvue/treetable'
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'
import { NodeService } from '@/service/NodeService'

const toast = useToast()

const nodes = ref<TreeNode[] | null>(null)
const selectedKey = ref<TreeTableSelectionKeys | undefined>(undefined)
const code = ref({
  basic: `
<TreeTable v-model:selectionKeys="selectedKey" :value="nodes" selectionMode="single" @nodeSelect="onNodeSelect" @nodeUnselect="onNodeUnselect" :metaKeySelection="false" tableStyle="min-width: 50rem">
    <Column field="name" header="Name" expander style="width: 34%"></Column>
    <Column field="size" header="Size" style="width: 33%"></Column>
    <Column field="type" header="Type" style="width: 33%"></Column>
</TreeTable>
`,
  options: `
<template>
    <div class="card">
        <TreeTable v-model:selectionKeys="selectedKey" :value="nodes" selectionMode="single" @nodeSelect="onNodeSelect" @nodeUnselect="onNodeUnselect" :metaKeySelection="false" tableStyle="min-width: 50rem">
            <Column field="name" header="Name" expander style="width: 34%"></Column>
            <Column field="size" header="Size" style="width: 33%"></Column>
            <Column field="type" header="Type" style="width: 33%"></Column>
        </TreeTable>
        <Toast />
    </div>
</template>

<script>
import { NodeService } from '@/service/NodeService';

export default {
    data() {
        return {
            nodes: null,
            selectedKey: null
        }
    },
    mounted() {
        NodeService.getTreeTableNodes().then((data) => (this.nodes = data));
    },
    methods: {
        onNodeSelect(node) {
            this.$toast.add({ severity: 'success', summary: 'Node Selected', detail: node.data.name, life: 3000 });
        },
        onNodeUnselect(node) {
            this.$toast.add({ severity: 'warn', summary: 'Node Unselected', detail: node.data.name, life: 3000 });
        }
    }
}
<\/script>
`,
  composition: `
<template>
    <div class="card">
        <TreeTable v-model:selectionKeys="selectedKey" :value="nodes" selectionMode="single" @nodeSelect="onNodeSelect" @nodeUnselect="onNodeUnselect" :metaKeySelection="false" tableStyle="min-width: 50rem">
                <Column field="name" header="Name" expander style="width: 34%"></Column>
            <Column field="size" header="Size" style="width: 33%"></Column>
            <Column field="type" header="Type" style="width: 33%"></Column>
        </TreeTable>
        <Toast />
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useToast } from 'diatonicvue/usetoast'
import { NodeService } from '@/service/NodeService';

onMounted(() => {
    NodeService.getTreeTableNodes().then((data) => (nodes.value = data));
});

const nodes = ref();
const selectedKey = ref();
const toast = useToast();
const onNodeSelect = (node) => {
    toast.add({ severity: 'success', summary: 'Node Selected', detail: node.data.name, life: 3000 });
};
const onNodeUnselect = (node) => {
    toast.add({ severity: 'warn', summary: 'Node Unselected', detail: node.data.name, life: 3000 });
};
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
function onNodeSelect(node: TreeNode) {
  toast.add({
    severity: 'success',
    summary: 'Node Selected',
    detail: node.data.name,
    life: 3000,
  })
}
function onNodeUnselect(node: TreeNode) {
  toast.add({
    severity: 'warn',
    summary: 'Node Unselected',
    detail: node.data.name,
    life: 3000,
  })
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>TreeTable provides <i>nodeSelect</i> and <i>nodeUnselect</i> events to listen selection events.</p>
  </DocSectionText>
  <DeferredDemo @load="loadDemoData">
    <div class="card">
      <TreeTable v-model:selection-keys="selectedKey" :value="nodes" selection-mode="single" :meta-key-selection="false" table-style="min-width: 50rem" @node-select="onNodeSelect" @node-unselect="onNodeUnselect">
        <Column field="name" header="Name" expander style="width: 34%" />
        <Column field="size" header="Size" style="width: 33%" />
        <Column field="type" header="Type" style="width: 33%" />
      </TreeTable>
    </div>
  </DeferredDemo>
  <DocSectionCode :code="code" :service="['NodeService']" />
</template>
