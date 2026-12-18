<script setup lang="ts">
import type { TreeExpandedKeys } from 'diatonicvue/tree'
import type { TreeNode } from 'diatonicvue/treenode'
import { onMounted, ref } from 'vue'
import Button from '@/volt/Button.vue'
import Tree from '@/volt/Tree.vue'
import { NodeService } from '~/service/NodeService'

const nodes = ref<TreeNode[] | undefined>(undefined)
const expandedKeys = ref<TreeExpandedKeys>({})

onMounted(() => {
  NodeService.getTreeNodes().then(data => (nodes.value = data))
})

function expandAll() {
  for (const node of nodes.value!) {
    expandNode(node)
  }

  expandedKeys.value = { ...expandedKeys.value }
}

function collapseAll() {
  expandedKeys.value = {}
}

function expandNode(node: TreeNode) {
  if (node.children && node.children.length) {
    expandedKeys.value[node.key] = true

    for (const child of node.children) {
      expandNode(child)
    }
  }
}

const code = ref(`
<template>
    <div class="card">
        <div class="flex flex-wrap gap-2 mb-6">
            <Button type="button" icon="di di-plus" label="Expand All" @click="expandAll" />
            <Button type="button" icon="di di-minus" label="Collapse All" @click="collapseAll" />
        </div>
        <Tree v-model:expandedKeys="expandedKeys" :value="nodes" class="w-full md:w-[30rem]"></Tree>
    </div>
</template>

<script setup lang="ts">
import { NodeService } from '@/service/NodeService';
import Tree from '@/volt/Tree.vue';
import Button from '@/volt/Button.vue';
import { onMounted, ref } from 'vue';

const nodes = ref(null);
const expandedKeys = ref({});

onMounted(() => {
    NodeService.getTreeNodes().then((data) => (nodes.value = data));
});

const expandAll = () => {
    for (let node of nodes.value) {
        expandNode(node);
    }

    expandedKeys.value = { ...expandedKeys.value };
};

const collapseAll = () => {
    expandedKeys.value = {};
};

const expandNode = (node) => {
    if (node.children && node.children.length) {
        expandedKeys.value[node.key] = true;

        for (let child of node.children) {
            expandNode(child);
        }
    }
};
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      Tree state can be controlled programmatically with the <i>expandedKeys</i> property that defines the keys that are expanded. This property is a Map instance whose key is the key of a node and value is a boolean. Note that
      <i>expandedKeys</i> also supports two-way binding with the v-model directive.
    </p>
  </DocSectionText>
  <div class="card">
    <div class="flex flex-wrap gap-2 mb-6">
      <Button type="button" icon="di di-plus" label="Expand All" @click="expandAll" />
      <Button type="button" icon="di di-minus" label="Collapse All" @click="collapseAll" />
    </div>
    <Tree v-model:expanded-keys="expandedKeys" :value="nodes" class="w-full md:w-[30rem]" />
  </div>
  <DocSectionCode :code="code" />
</template>
