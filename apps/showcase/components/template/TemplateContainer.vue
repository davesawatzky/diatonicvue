<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  templateData: {
    type: Object,
    required: true,
  },
})

const components = computed(() => {
  return props.templateData?.components?.map(({
    name,
    ...rest
  }: { name: string, [key: string]: unknown }) => ({
    ...rest,
    name,
  }))
})
</script>

<template>
  <div class="flex flex-col gap-8">
    <template v-for="(component, index) in components" :key="`component-${index}`">
      <component :is="component.name" v-bind="component.props">
        <template v-for="(slotContent, slotName) in component.slots" :key="slotName" #[slotName]>
          <div v-html="slotContent" />
        </template>
      </component>
      <slot v-if="Number(index) < components.length - 1" :key="`separator-${index}`" name="separator" />
    </template>
  </div>
</template>
