<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('Message'),
    key: 'Message',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Message closable severity="info" icon="di di-send">
      Info Message
    </Message>
  </DocPTViewer>
</template>
