<script setup lang="ts">
import type { TreeSelectionKeys } from 'diatonicvue/tree'
import type { TreeNode } from 'diatonicvue/treenode'
import { onMounted, ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'
import { NodeService } from '@/service/NodeService'

const nodes = ref<TreeNode[]>([])
const selectedKey = ref<TreeSelectionKeys | undefined>(undefined)
const docs = ref([
  {
    data: getPTOptions('Tree'),
    key: 'Tree',
  },
])

onMounted(() => {
  NodeService.getTreeNodes().then(data => nodes.value = data)
})
</script>

<template>
  <DocPTViewer :docs="docs">
    <Tree v-model:selection-keys="selectedKey" filter :value="nodes" selection-mode="checkbox" class="w-full md:w-[30rem]" />
  </DocPTViewer>
</template>
