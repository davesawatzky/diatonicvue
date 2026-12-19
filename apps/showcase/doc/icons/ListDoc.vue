<script setup lang="ts">
import type { IconItem } from '@/service/IconService'
import { computed, onMounted, ref } from 'vue'
import { IconService } from '@/service/IconService'

const icons = ref<IconItem[]>([])
const filter = ref<string>('')

const filteredIcons = computed(() => {
  const sanitizedInput = filter.value.replace(/[^\w\s]/g, '').replace(/\s/g, '')
  if (filter.value) {
    return icons.value.filter((icon) => {
      return icon.icon.tags.some(tag => tag.replace(/[^\w\s]/g, '').replace(/\s/g, '').includes(sanitizedInput.toLowerCase())) || icon.properties.name.replace(/[^\w\s]/g, '').replace(/\s/g, '').toLowerCase().includes(sanitizedInput.toLowerCase())
    })
  }
  else {
    return icons.value
  }
})

onMounted(() => {
  IconService.getIcons().then((data) => {
    const d_icons = data.filter((value) => {
      return !value.icon.tags.includes('deprecate')
    })
    d_icons.sort((icon1, icon2) => {
      if (icon1.properties.name < icon2.properties.name)
        return -1
      else if (icon1.properties.name > icon2.properties.name)
        return 1
      else return 0
    })
    icons.value = d_icons
  })
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Here is the full list of DiatonicIcons. More icons will be added periodically and you may also <a href="https://github.com/primefaces/primeicons/issues">request new icons</a> at the issue tracker.</p>
  </DocSectionText>

  <InputText v-model="filter" class="w-full p-4 mt-4 mb-6" placeholder="Search an icon" />

  <div class="card">
    <div class="grid grid-cols-12 gap-4 text-center">
      <div v-for="icon of filteredIcons" :key="icon.properties.name" class="col-span-12 md:col-span-2 mb-8">
        <i :class="`text-2xl mb-4 text-surface-500 dark:text-surface-400 di di-${icon.properties.name}`" />
        <div>di-{{ icon.properties.name }}</div>
      </div>
    </div>
  </div>
</template>
