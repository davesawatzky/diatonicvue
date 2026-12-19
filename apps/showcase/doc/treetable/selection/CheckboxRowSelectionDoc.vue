<script setup lang="ts">
import type { TreeNode } from 'diatonicvue/treenode'
import type { TreeTableSelectionKeys } from 'diatonicvue/treetable'
import { ref } from 'vue'
import { NodeService } from '@/service/NodeService'

const nodes = ref<TreeNode[]>([])
const selectedKey = ref<TreeTableSelectionKeys | undefined>(undefined)
const introCode = ref({
  basic: `
{
    '0-0': {
        partialChecked: false,
        checked: true
    }
}
`,
})
const code = ref({
  basic: `
<TreeTable v-model:selectionKeys="selectedKey" :value="nodes" selectionMode="checkbox" tableStyle="min-width: 50rem">
    <Column field="name" header="Name" expander style="width: 34%"></Column>
    <Column field="size" header="Size" style="width: 33%"></Column>
    <Column field="type" header="Type" style="width: 33%"></Column>
</TreeTable>
`,
  options: `
<template>
    <div class="card">
        <TreeTable v-model:selectionKeys="selectedKey" :value="nodes" selectionMode="checkbox" tableStyle="min-width: 50rem">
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
            selectedKey: null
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
        <TreeTable v-model:selectionKeys="selectedKey" :value="nodes" selectionMode="checkbox" tableStyle="min-width: 50rem">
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
const selectedKey = ref();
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
    <p>Selection of multiple nodes via checkboxes is enabled by configuring <i>selectionMode</i> as <i>checkbox</i>.</p>
    <p>
      In checkbox selection mode, value binding should be a key-value pair where key (or the dataKey) is the node key and value is an object that has <i>checked</i> and <i>partialChecked</i> properties to represent the checked state of a node.
    </p>
  </DocSectionText>
  <DocSectionCode :code="introCode" hide-toggle-code import-code hide-stack-blitz />
  <DeferredDemo @load="loadDemoData">
    <div class="card">
      <TreeTable v-model:selection-keys="selectedKey" :value="nodes" selection-mode="checkbox" table-style="min-width: 50rem">
        <Column field="name" header="Name" expander style="width: 34%" />
        <Column field="size" header="Size" style="width: 33%" />
        <Column field="type" header="Type" style="width: 33%" />
      </TreeTable>
    </div>
  </DeferredDemo>
  <DocSectionCode :code="code" :service="['NodeService']" />
</template>
