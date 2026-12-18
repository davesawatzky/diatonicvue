<script setup lang="ts">
import type { TreeNode } from 'diatonicvue/treenode'
import { onMounted, ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'
import { NodeService } from '@/service/NodeService'

const nodes = ref<TreeNode[]>([])
const selectedValue = ref(null)
const docs = ref([
  {
    data: getPTOptions('TreeSelect'),
    key: 'TreeSelect',
  },
])

onMounted(() => {
  NodeService.getTreeNodes().then(data => nodes.value = data)
})
</script>

<template>
  <DocPTViewer :docs="docs">
    <TreeSelect v-model="selectedValue" :options="nodes" selection-mode="checkbox" show-clear placeholder="Select Item" class="md:w-80 w-full" />
  </DocPTViewer>
</template>
