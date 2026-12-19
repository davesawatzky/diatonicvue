<script setup lang="ts">
import { ref } from 'vue'
import Avatar from '@/volt/Avatar.vue'
import AvatarGroup from '@/volt/AvatarGroup.vue'

const code = ref(`
<template>
    <div class="card flex justify-center">
        <AvatarGroup>
            <Avatar image="https://picsum.photos/seed/avatar-amyelsner/128/128" shape="circle" />
            <Avatar image="https://picsum.photos/seed/avatar-asiyajavayant/128/128" shape="circle" />
            <Avatar image="https://picsum.photos/seed/avatar-onyamalimba/128/128" shape="circle" />
            <Avatar image="https://picsum.photos/seed/avatar-ionibowcher/128/128" shape="circle" />
            <Avatar image="https://picsum.photos/seed/avatar-xuxuefeng/128/128" shape="circle" />
            <Avatar label="+2" shape="circle" />
        </AvatarGroup>
    </div>
</template>

<script setup lang="ts">
import Avatar from '@/volt/Avatar.vue';
import AvatarGroup from '@/volt/AvatarGroup.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Grouping is available by wrapping multiple Avatar components inside an AvatarGroup.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <AvatarGroup>
      <Avatar image="https://picsum.photos/seed/avatar-amyelsner/128/128" shape="circle" />
      <Avatar image="https://picsum.photos/seed/avatar-asiyajavayant/128/128" shape="circle" />
      <Avatar image="https://picsum.photos/seed/avatar-onyamalimba/128/128" shape="circle" />
      <Avatar image="https://picsum.photos/seed/avatar-ionibowcher/128/128" shape="circle" />
      <Avatar image="https://picsum.photos/seed/avatar-xuxuefeng/128/128" shape="circle" />
      <Avatar label="+2" shape="circle" />
    </AvatarGroup>
  </div>
  <DocSectionCode :code="code" />
</template>
