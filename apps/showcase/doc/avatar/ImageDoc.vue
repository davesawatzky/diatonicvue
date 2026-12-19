<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<Avatar image="/images/avatar/amyelsner.png" class="mr-2" size="xlarge" shape="circle" />
<Avatar image="/images/avatar/asiyajavayant.png" class="mr-2" size="large" shape="circle" />
<Avatar image="/images/avatar/onyamalimba.png" shape="circle" />

<OverlayBadge value="4" severity="danger" class="inline-flex">
    <Avatar class="p-overlay-badge" image="https://picsum.photos/seed/org-walter/128/128" size="xlarge" />
</OverlayBadge>

<Avatar image="https://www.gravatar.com/avatar/05dfd4b41340d09cae045235eb0893c3?d=mp" class="flex items-center justify-center mr-2" size="xlarge" />
`,
  options: `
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
                <OverlayBadge value="4" severity="danger" class="inline-flex">
                    <Avatar class="p-overlay-badge" image="https://picsum.photos/seed/org-walter/128/128" size="xlarge" />
                </OverlayBadge>
            </div>

            <div class="flex-auto">
                <h5>Gravatar</h5>
                <Avatar image="https://www.gravatar.com/avatar/05dfd4b41340d09cae045235eb0893c3?d=mp" class="flex items-center justify-center mr-2" size="xlarge" />
            </div>
        </div>
    </div>
</template>

<script>

<\/script>
`,
  composition: `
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
                <OverlayBadge value="4" severity="danger" class="inline-flex">
                    <Avatar class="p-overlay-badge" image="https://picsum.photos/seed/org-walter/128/128" size="xlarge" />
                </OverlayBadge>
            </div>

            <div class="flex-auto">
                <h5>Gravatar</h5>
                <Avatar image="https://www.gravatar.com/avatar/05dfd4b41340d09cae045235eb0893c3?d=mp" class="flex items-center justify-center mr-2" size="xlarge" />
            </div>
        </div>
    </div>
</template>

<script setup>

<\/script>
`,
})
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
        <OverlayBadge value="4" severity="danger" class="inline-flex">
          <Avatar class="p-overlay-badge" image="https://picsum.photos/seed/org-walter/128/128" size="xlarge" />
        </OverlayBadge>
      </div>

      <div class="flex-auto">
        <h5>Gravatar</h5>
        <Avatar image="https://www.gravatar.com/avatar/05dfd4b41340d09cae045235eb0893c3?d=mp" class="flex items-center justify-center mr-2" size="xlarge" />
      </div>
    </div>
  </div>
  <DocSectionCode :code="code" />
</template>
