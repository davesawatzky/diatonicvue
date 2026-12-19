<script setup lang="ts">
import type { TreeNode } from 'diatonicvue/treenode'
import { onMounted, ref } from 'vue'
import Tree from '@/volt/Tree.vue'
import { NodeService } from '~/service/NodeService'

const nodes = ref<TreeNode[] | undefined>(undefined)

onMounted(() => {
  NodeService.getTreeNodes().then(data => (nodes.value = data))
})

const code = ref(`
<template>
    <div class="card">
        <Tree :value="nodes" class="w-full md:w-120"></Tree>
    </div>
</template>

<script setup lang="ts">
import Tree from '@/volt/Tree.vue';
import { ref, onMounted } from 'vue';
import { NodeService } from '@/service/NodeService';

const nodes = ref(null);

onMounted(() => {
    NodeService.getTreeNodes().then((data) => (nodes.value = data));
});
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Tree component requires an array of TreeNode objects as its <i>value</i>.</p>
  </DocSectionText>
  <div class="card">
    <Tree :value="nodes" class="w-full md:w-120" />
  </div>
  <DocSectionCode :code="code" />
</template>
