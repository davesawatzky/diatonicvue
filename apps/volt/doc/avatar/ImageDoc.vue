<script setup lang="ts">
import { ref } from 'vue'
import Avatar from '@/volt/Avatar.vue'
import OverlayBadge from '@/volt/OverlayBadge.vue'

const code = ref(`
<template>
    <div class="card">
        <div class="flex flex-wrap gap-8">
            <div class="flex-auto">
                <h5>Image</h5>
                <Avatar image="https://picsum.photos/seed/avatar-amyelsner/128/128" class="mr-2" size="xlarge" shape="circle" />
                <Avatar image="https://picsum.photos/seed/avatar-asiyajavayant/128/128" class="mr-2" size="large" shape="circle" />
                <Avatar image="https://picsum.photos/seed/avatar-onyamalimba/128/128" shape="circle" />
            </div>

            <div class="flex-auto">
                <h5>Badge</h5>
                <OverlayBadge value="4" severity="danger">
                    <Avatar class="p-overlay-badge" image="https://picsum.photos/seed/org-walter/128/128" size="xlarge" />
                </OverlayBadge>
            </div>

            <div class="flex-auto">
                <h5>Gravatar</h5>
                <Avatar image="https://www.gravatar.com/avatar/05dfd4b41340d09cae045235eb0893c3?d=mp" size="xlarge" />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import Avatar from '@/volt/Avatar.vue';
import OverlayBadge from '@/volt/OverlayBadge.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Use the <i>image</i> property to display an image as an Avatar.</p>
  </DocSectionText>
  <div class="card">
    <div class="flex flex-wrap gap-8">
      <div class="flex-auto">
        <h5>Image</h5>
        <Avatar image="https://picsum.photos/seed/avatar-amyelsner/128/128" class="mr-2" size="xlarge" shape="circle" />
        <Avatar image="https://picsum.photos/seed/avatar-asiyajavayant/128/128" class="mr-2" size="large" shape="circle" />
        <Avatar image="https://picsum.photos/seed/avatar-onyamalimba/128/128" shape="circle" />
      </div>

      <div class="flex-auto">
        <h5>Badge</h5>
        <OverlayBadge value="4" severity="danger">
          <Avatar class="p-overlay-badge" image="https://picsum.photos/seed/org-walter/128/128" size="xlarge" />
        </OverlayBadge>
      </div>

      <div class="flex-auto">
        <h5>Gravatar</h5>
        <Avatar image="https://www.gravatar.com/avatar/05dfd4b41340d09cae045235eb0893c3?d=mp" size="xlarge" />
      </div>
    </div>
  </div>
  <DocSectionCode :code="code" />
</template>
