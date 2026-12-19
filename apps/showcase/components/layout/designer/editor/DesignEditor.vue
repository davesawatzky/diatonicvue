<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppState } from '@/composables/useAppState'
import { useDesignerService } from '@/composables/useDesignerService'

defineProps({
  deferred: {
    type: Boolean,
    default: true,
  },
})
const router = useRouter()
const appState = useAppState()
const route = useRoute()

const designerService = useDesignerService()

const isComponentRoute = computed(() => {
  return appState.designer.theme.preset?.components[route.name as string] != null
})

watch(() => router.currentRoute.value, () => {
  if (!isComponentRoute.value && appState.designer.activeTab === '2') {
    appState.designer.activeTab = '0'
  }
})

function onKeyDown(event: KeyboardEvent) {
  if (event.code === 'Enter' || event.code === 'NumpadEnter') {
    designerService.applyTheme(appState.designer.theme)
    event.preventDefault()
  }
}
</script>

<template>
  <Tabs v-model:value="$appState.designer.activeTab" :lazy="deferred">
    <TabList>
      <Tab value="0">
        Primitive
      </Tab>
      <Tab value="1">
        Semantic
      </Tab>
      <Tab value="2" :disabled="!isComponentRoute">
        Component
      </Tab>
      <Tab value="3">
        Custom
      </Tab>
      <Tab value="4" class="ml-auto!">
        Settings
      </Tab>
    </TabList>
    <TabPanels>
      <TabPanel value="0">
        <div>
          <form class="flex flex-col gap-3" @keydown="onKeyDown">
            <DesignBorderRadius />
            <DesignColors />
          </form>
        </div>
      </TabPanel>
      <TabPanel value="1">
        <DesignSemantic />
      </TabPanel>
      <TabPanel value="2">
        <form v-if="isComponentRoute" @keydown="onKeyDown">
          <DesignComponent />
        </form>
      </TabPanel>
      <TabPanel value="3">
        <DesignCustomTokens />
      </TabPanel>
      <TabPanel value="4">
        <DesignSettings />
      </TabPanel>
    </TabPanels>
  </Tabs>
</template>
