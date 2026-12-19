<script setup lang="ts">
import type { TreeSelectionKeys } from 'diatonicvue/tree'
import type { TreeNode } from 'diatonicvue/treenode'
import { onMounted, ref } from 'vue'
import { NodeService } from '@/service/NodeService'

const checked = ref(false)
const nodes = ref<TreeNode[]>([])
const selectedKeys = ref<TreeSelectionKeys | undefined>(undefined)
const code = ref({
  basic: `
<Tree v-model:selectionKeys="selectedKeys" :value="nodes"
    selectionMode="multiple" :metaKeySelection="checked"></Tree>
`,
  options: `
<template>
    <div class="card">
        <div class="flex items-center mb-6 gap-2">
            <ToggleSwitch v-model="checked" inputId="input-metakey" />
            <label for="input-metakey">MetaKey</label>
        </div>
        <Tree v-model:selectionKeys="selectedKeys" :value="nodes" selectionMode="multiple" :metaKeySelection="checked" class="w-full md:w-[30rem]"></Tree>
    </div>
</template>

<script>
import { NodeService } from '@/service/NodeService';

export default {
    data() {
        return {
            checked: false,
            nodes: null,
            selectedKeys: null
        };
    },
    mounted() {
        NodeService.getTreeNodes().then((data) => (this.nodes = data));
    }
}
<\/script>
`,
  composition: `
<template>
    <div class="card">
        <div class="flex items-center mb-6 gap-2">
            <ToggleSwitch v-model="checked" inputId="input-metakey" />
            <label for="input-metakey">MetaKey</label>
        </div>
        <Tree v-model:selectionKeys="selectedKeys" :value="nodes" selectionMode="multiple" :metaKeySelection="checked" class="w-full md:w-[30rem]"></Tree>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { NodeService } from '@/service/NodeService';

const nodes = ref(null);
const selectedKeys = ref(null);
const checked = ref(false);

onMounted(() => {
    NodeService.getTreeNodes().then((data) => (nodes.value = data));
});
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
...`,
})

onMounted(() => {
  NodeService.getTreeNodes().then(data => nodes.value = data)
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      More than one node is selectable by setting <i>selectionMode</i> to <i>multiple</i>. By default in multiple selection mode, metaKey press (e.g. <i>⌘</i>) is not necessary to add to existing selections. When the optional
      <i>metaKeySelection</i> is present, behavior is changed in a way that selecting a new node requires meta key to be present. Note that in touch enabled devices, Tree always ignores metaKey.
    </p>
    <p>In multiple selection mode, value binding should be a key-value pair where key is the node key and value is a boolean to indicate selection.</p>
  </DocSectionText>
  <div class="card">
    <div class="flex items-center mb-6 gap-2">
      <ToggleSwitch v-model="checked" input-id="input-metakey" />
      <label for="input-metakey">MetaKey</label>
    </div>
    <Tree v-model:selection-keys="selectedKeys" :value="nodes" selection-mode="multiple" :meta-key-selection="checked" class="w-full md:w-[30rem]" />
  </div>
  <DocSectionCode :code="code" v-bind="$attrs" :service="['NodeService']" />
</template>
