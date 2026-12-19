<script setup lang="ts">
import type { TreeNode } from 'diatonicvue/treenode'
import { onMounted, ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'
import { NodeService } from '@/service/NodeService'

const nodes = ref<TreeNode[]>([])
const docs = ref([
  {
    data: getPTOptions('TreeTable'),
    key: 'TreeTable',
  },
  {
    data: getPTOptions('Column'),
    key: 'Column',
  },
])

onMounted(() => {
  NodeService.getTreeTableNodes().then(data => nodes.value = data)
})
</script>

<template>
  <DocPTViewer :docs="docs">
    <TreeTable :value="nodes" table-style="min-width: 30rem">
      <Column field="name" header="Name" expander style="width: 34%" />
      <Column field="size" header="Size" style="width: 33%" />
      <Column field="type" header="Type" style="width: 33%" />
    </TreeTable>
  </DocPTViewer>
</template>
