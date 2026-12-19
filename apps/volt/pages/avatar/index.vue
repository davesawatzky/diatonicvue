<script setup lang="ts">
import { ref } from 'vue'
import AvatarGroupDoc from '@/doc/avatar/AvatarGroupDoc.vue'
import DownloadDoc from '@/doc/avatar/DownloadDoc.vue'
import IconDoc from '@/doc/avatar/IconDoc.vue'
import ImageDoc from '@/doc/avatar/ImageDoc.vue'
import ImportDoc from '@/doc/avatar/ImportDoc.vue'
import LabelDoc from '@/doc/avatar/LabelDoc.vue'

const docs = ref([
  {
    id: 'dowload',
    label: 'Download',
    component: DownloadDoc,
  },
  {
    id: 'import',
    label: 'Import',
    component: ImportDoc,
  },
  {
    id: 'label',
    label: 'Label',
    component: LabelDoc,
  },
  {
    id: 'icon',
    label: 'Icon',
    component: IconDoc,
  },
  {
    id: 'image',
    label: 'Image',
    component: ImageDoc,
  },
  {
    id: 'avatargroup',
    label: 'AvatarGroup',
    component: AvatarGroupDoc,
  },
])
</script>

<template>
  <DocComponent title="Vue Avatar Component" header="Avatar" description="Avatar represents people using icons, labels and images." :component-docs="docs" :preset-keys="['AvatarGroup']" />
</template>
