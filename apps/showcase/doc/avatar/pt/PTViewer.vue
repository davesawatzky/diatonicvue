<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('Avatar'),
    key: 'Avatar',
  },
  {
    data: getPTOptions('AvatarGroup'),
    key: 'AvatarGroup',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <div class="flex flex-wrap gap-8">
      <AvatarGroup>
        <Avatar label="P" size="xlarge" shape="circle" />
        <Avatar icon="di di-user" size="xlarge" shape="circle" />
        <Avatar image="https://www.gravatar.com/avatar/05dfd4b41340d09cae045235eb0893c3?d=mp" class="flex items-center justify-center" size="xlarge" shape="circle" />
      </AvatarGroup>
    </div>
  </DocPTViewer>
</template>
