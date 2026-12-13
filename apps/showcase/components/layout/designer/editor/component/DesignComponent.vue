<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import EventBus from '@/app/AppEventBus'
import { useAppState } from '@/composables/useAppState'

const route = useRoute()
const appState = useAppState()

const componentKey = computed(() => {
  return route.name
})
const tokens = computed(() => {
  return appState.designer.theme.preset!.components[componentKey.value as string]
})
const lightTokens = computed(() => {
  return tokens.value.colorScheme?.light
})
const darkTokens = computed(() => {
  return tokens.value.colorScheme?.dark
})
const hasColorScheme = computed(() => {
  return tokens.value.colorScheme != undefined
})
const hasCommonTokens = computed(() => {
  return Object.keys(tokens.value).some((name) => {
    return name !== 'colorScheme' && name !== 'css'
  })
})
const activeColorScheme = computed(() => {
  return appState.darkTheme ? 'cs-1' : 'cs-0'
})

function onColorSchemeChange() {
  EventBus.emit('dark-mode-toggle', {
    dark: !appState.darkTheme,
  })
}
</script>

<template>
  <section>
    <div class="text-lg font-semibold capitalize mb-2">
      {{ componentKey }}
    </div>
    <Fieldset legend="Common" :toggleable="true" class="mb-3">
      <div class="flex flex-col gap-3">
        <template v-if="hasCommonTokens">
          <template v-for="(value, name) in tokens" :key="name">
            <DesignComponentSection v-if="name !== 'colorScheme' && name !== 'css'" :component-key="componentKey" :path="name" />
          </template>
        </template>
        <span v-else class="block py-3">There are no design tokens</span>
      </div>
    </Fieldset>
    <Fieldset legend="Color Scheme" :toggleable="true">
      <Tabs v-if="hasColorScheme" :value="activeColorScheme" @update:value="onColorSchemeChange">
        <TabList>
          <Tab value="cs-0">
            Light
          </Tab>
          <Tab value="cs-1">
            Dark
          </Tab>
        </TabList>
        <TabPanels>
          <TabPanel value="cs-0">
            <div class="flex flex-col gap-3">
              <DesignComponentSection v-for="(value, name) in lightTokens" :key="name" :component-key="componentKey" :path="`colorScheme.light.${name}`" />
            </div>
          </TabPanel>
          <TabPanel value="cs-1">
            <div class="flex flex-col gap-3">
              <DesignComponentSection v-for="(value, name) in darkTokens" :key="name" :component-key="componentKey" :path="`colorScheme.dark.${name}`" />
            </div>
          </TabPanel>
        </TabPanels>
      </Tabs>
      <span v-else class="block py-3">There are no design tokens defined per color scheme.</span>
    </Fieldset>
  </section>
</template>
