<script setup lang="ts">
import { computed } from 'vue'
import { useAppState } from '@/composables/useAppState'

const appState = useAppState()

const radiusTokens = computed(() => appState.designer.theme.preset!.primitive.borderRadius)
</script>

<template>
  <Fieldset legend="Rounded" :toggleable="true">
    <section class="grid grid-cols-4 gap-x-2 gap-y-3">
      <div class="flex flex-col gap-1">
        <DesignTokenField v-model="radiusTokens.none" label="None" />
      </div>
      <div class="flex flex-col gap-1">
        <DesignTokenField v-model="radiusTokens.xs" label="Extra Small" />
      </div>
      <div class="flex flex-col gap-1">
        <DesignTokenField v-model="radiusTokens.sm" label="Small" />
      </div>
      <div class="flex flex-col gap-1">
        <DesignTokenField v-model="radiusTokens.md" label="Medium" />
      </div>
      <div class="flex flex-col gap-1">
        <DesignTokenField v-model="radiusTokens.lg" label="Large" />
      </div>
      <div class="flex flex-col gap-1">
        <DesignTokenField v-model="radiusTokens.xl" label="Extra Large" />
      </div>
    </section>
  </Fieldset>
</template>
