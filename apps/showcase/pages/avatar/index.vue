<script setup lang="ts">
import { ref } from 'vue'
import AccessibilityDoc from '@/doc/avatar/AccessibilityDoc.vue'
import AvatarGroupDoc from '@/doc/avatar/AvatarGroupDoc.vue'
import IconDoc from '@/doc/avatar/IconDoc.vue'
import ImageDoc from '@/doc/avatar/ImageDoc.vue'
import ImportDoc from '@/doc/avatar/ImportDoc.vue'
import LabelDoc from '@/doc/avatar/LabelDoc.vue'
import PTComponent from '@/doc/avatar/pt/index.vue'
import ThemingDoc from '@/doc/avatar/theming/index.vue'

const docs = ref([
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
  {
    id: 'accessibility',
    label: 'Accessibility',
    component: AccessibilityDoc,
  },
])
const ptComponent = ref(PTComponent)
const themingDoc = ref(ThemingDoc)
</script>

<template>
  <DocComponent
    title="Vue Avatar Component"
    header="Avatar"
    description="Avatar represents people using icons, labels and images."
    :component-docs="docs"
    :api-docs="['Avatar', 'AvatarGroup']"
    :pt-tab-component="ptComponent"
    :theming-docs="themingDoc"
  />
</template>
