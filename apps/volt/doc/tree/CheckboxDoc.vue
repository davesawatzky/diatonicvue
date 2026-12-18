<script setup lang="ts">
import type { TreeSelectionKeys } from 'diatonicvue/tree'
import type { TreeNode } from 'diatonicvue/treenode'
import { onMounted, ref } from 'vue'
import Tree from '@/volt/Tree.vue'
import { NodeService } from '~/service/NodeService'

const nodes = ref<TreeNode[] | undefined>(undefined)
const selectedKeys = ref<TreeSelectionKeys>()

onMounted(() => {
  NodeService.getTreeNodes().then(data => (nodes.value = data))
})

const code = ref(`
<template>
    <div class="card">
        <Tree v-model:selectionKeys="selectedKeys" :value="nodes" selectionMode="checkbox" class="w-full md:w-[30rem]"></Tree>
    </div>
</template>

<script setup lang="ts">
import { NodeService } from '@/service/NodeService';
import Tree from '@/volt/Tree.vue';
import { onMounted, ref } from 'vue';

const nodes = ref(null);
const selectedKeys = ref(null);

onMounted(() => {
    NodeService.getTreeNodes().then((data) => (nodes.value = data));
});
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Selection of multiple nodes via checkboxes is enabled by configuring <i>selectionMode</i> as <i>checkbox</i>.</p>
    <p>
      In checkbox selection mode, value binding should be a key-value pair where key is the node key and value is an object that has <i>checked</i> and <i>partialChecked</i> properties to represent the checked state of a node object to indicate
      selection.
    </p>
  </DocSectionText>
  <div class="card">
    <Tree v-model:selection-keys="selectedKeys" :value="nodes" selection-mode="checkbox" class="w-full md:w-[30rem]" />
  </div>
  <DocSectionCode :code="code" />
</template>
