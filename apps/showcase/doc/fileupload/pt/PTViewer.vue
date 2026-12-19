<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('FileUpload'),
    key: 'FileUpload',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <div class="w-full">
      <FileUpload name="demo[]" url="/api/upload" :multiple="true" accept="image/*" :max-file-size="1000000">
        <template #empty>
          <span>Drag and drop files to here to upload.</span>
        </template>
      </FileUpload>
    </div>
  </DocPTViewer>
</template>
