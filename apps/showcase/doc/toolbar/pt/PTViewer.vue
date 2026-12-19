<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('Toolbar'),
    key: 'Toolbar',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <Toolbar class="w-full">
      <template #start>
        <Button icon="di di-plus" class="mr-2" severity="secondary" text />
        <Button icon="di di-print" class="mr-2" severity="secondary" text />
        <Button icon="di di-upload" severity="secondary" text />
      </template>

      <template #center>
        <IconField>
          <InputIcon>
            <i class="di di-search" />
          </InputIcon>
          <InputText placeholder="Search" />
        </IconField>
      </template>

      <template #end>
        <Button label="Save" />
      </template>
    </Toolbar>
  </DocPTViewer>
</template>
