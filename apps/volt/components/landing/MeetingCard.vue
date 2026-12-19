<script setup lang="ts">
import Avatar from '@/volt/Avatar.vue'
import AvatarGroup from '@/volt/AvatarGroup.vue'
import InputOtp from '@/volt/InputOtp.vue'
import SecondaryButton from '@/volt/SecondaryButton.vue'
</script>

<template>
  <div class="p-6 shadow-lg border border-transparent dark:border-surface-800 bg-surface-0 dark:bg-surface-900">
    <div class="flex justify-between items-center">
      <AvatarGroup class="mb-4 ms-2">
        <Avatar image="https://picsum.photos/seed/avatar-amyelsner/128/128" class="border-surface-0! dark:border-surface-900!" shape="circle" />
        <Avatar image="https://picsum.photos/seed/avatar-asiyajavayant/128/128" class="border-surface-0! dark:border-surface-900!" shape="circle" />
        <Avatar image="https://picsum.photos/seed/avatar-onyamalimba/128/128" class="border-surface-0! dark:border-surface-900!" shape="circle" />
        <Avatar image="https://picsum.photos/seed/avatar-ionibowcher/128/128" class="border-surface-0! dark:border-surface-900!" shape="circle" />
        <Avatar image="https://picsum.photos/seed/avatar-xuxuefeng/128/128" class="border-surface-0! dark:border-surface-900!" shape="circle" />
        <Avatar label="+2" shape="circle" class="text-xs" />
      </AvatarGroup>
      <SecondaryButton icon="di di-arrow-right" size="small" rounded class="-translate-y-2" />
    </div>
    <div class="text-xl font-medium text-surface-900 dark:text-surface-0 mb-3">
      Join the Meeting
    </div>
    <span class="text-muted-color">Enter your code to enter the meeting.</span>
    <InputOtp class="mt-4" />
  </div>
</template>
