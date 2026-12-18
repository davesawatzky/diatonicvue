<script setup lang="ts">
import type { TreeSelectionKeys } from 'diatonicvue/tree'
import type { TreeNode } from 'diatonicvue/treenode'
import { useToast } from 'diatonicvue/usetoast'
import { onMounted, ref } from 'vue'
import Tree from '@/volt/Tree.vue'
import { NodeService } from '~/service/NodeService'

const nodes = ref<TreeNode[] | undefined>(undefined)
const selectedKey = ref<TreeSelectionKeys>()
const toast = useToast()

onMounted(() => {
  NodeService.getTreeNodes().then(data => (nodes.value = data))
})

function onNodeSelect(node: TreeNode) {
  toast.add({
    severity: 'success',
    summary: 'Node Selected',
    detail: node.label,
    life: 3000,
  })
}

function onNodeUnselect(node: TreeNode) {
  toast.add({
    severity: 'warn',
    summary: 'Node Unselected',
    detail: node.label,
    life: 3000,
  })
}

function onNodeExpand(node: TreeNode) {
  toast.add({
    severity: 'info',
    summary: 'Node Expanded',
    detail: node.label,
    life: 3000,
  })
}

function onNodeCollapse(node: TreeNode) {
  toast.add({
    severity: 'info',
    summary: 'Node Collapsed',
    detail: node.label,
    life: 3000,
  })
}

const code = ref(`
<template>
    <div class="card">
        <Tree
            v-model:selectionKeys="selectedKey"
            :value="nodes"
            selectionMode="single"
            :metaKeySelection="false"
            @nodeSelect="onNodeSelect"
            @nodeUnselect="onNodeUnselect"
            @nodeExpand="onNodeExpand"
            @nodeCollapse="onNodeCollapse"
            class="w-full md:w-[30rem]"
        ></Tree>
    </div>
</template>

<script setup lang="ts">
import { NodeService } from '@/service/NodeService';
import Tree from '@/volt/Tree.vue';
import { useToast } from 'diatonicvue/usetoast';
import { onMounted, ref } from 'vue';

const nodes = ref(null);
const selectedKey = ref(null);
const toast = useToast();

onMounted(() => {
    NodeService.getTreeNodes().then((data) => (nodes.value = data));
});

const onNodeSelect = (node) => {
    toast.add({ severity: 'success', summary: 'Node Selected', detail: node.label, life: 3000 });
};

const onNodeUnselect = (node) => {
    toast.add({ severity: 'warn', summary: 'Node Unselected', detail: node.label, life: 3000 });
};

const onNodeExpand = (node) => {
    toast.add({ severity: 'info', summary: 'Node Expanded', detail: node.label, life: 3000 });
};

const onNodeCollapse = (node) => {
    toast.add({ severity: 'info', summary: 'Node Collapsed', detail: node.label, life: 3000 });
};
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>An event is provided for each type of user interaction such as expand, collapse and selection.</p>
  </DocSectionText>
  <div class="card">
    <Tree
      v-model:selection-keys="selectedKey"
      :value="nodes"
      selection-mode="single"
      :meta-key-selection="false"
      class="w-full md:w-[30rem]"
      @node-select="onNodeSelect"
      @node-unselect="onNodeUnselect"
      @node-expand="onNodeExpand"
      @node-collapse="onNodeCollapse"
    />
  </div>
  <DocSectionCode :code="code" />
</template>
