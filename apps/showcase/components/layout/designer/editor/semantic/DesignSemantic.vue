<script setup lang="ts">
import { computed } from 'vue'
import EventBus from '@/app/AppEventBus'
import { useAppState } from '@/composables/useAppState'
import { useDesignerService } from '@/composables/useDesignerService'

const appState = useAppState()

const designerService = useDesignerService()

const SEMANTIC_ORDER = [
  'primary',
  'surface',
  'focusRing',
  'formField',
  'list',
  'navigation',
  'overlay',
  'content',
  'mask',
]

const tokens = computed(() => {
  return appState.designer.theme.preset!.semantic
})
const commonTokens = computed(() => {
  const result: Record<string, unknown> = {}
  for (const key in tokens.value) {
    if (Object.hasOwn(tokens.value, key) && key !== 'colorScheme') {
      result[key] = tokens.value[key]
    }
  }
  return result
})
const commonPrimitives = computed(() => {
  return getPrimitives(commonTokens.value)
})
const hasCommonPrimitives = computed(() => {
  return Object.keys(commonPrimitives.value).length > 0
})
const commonObjects = computed(() => {
  return getObjects(commonTokens.value)
})
const lightTokens = computed(() => {
  return tokens.value.colorScheme?.light
})
const lightPrimitives = computed(() => {
  return getPrimitives(lightTokens.value || {})
})
const hasLightPrimitives = computed(() => {
  return Object.keys(lightPrimitives.value).length > 0
})
const lightObjects = computed(() => {
  return getObjects(lightTokens.value || {})
})
const darkTokens = computed(() => {
  return tokens.value.colorScheme?.dark
})
const darkPrimitives = computed(() => {
  return getPrimitives(darkTokens.value || {})
})
const hasDarkPrimitives = computed(() => {
  return Object.keys(darkPrimitives.value).length > 0
})
const darkObjects = computed(() => {
  return getObjects(darkTokens.value || {})
})
const activeColorScheme = computed(() => {
  return appState.darkTheme ? 'cs-1' : 'cs-0'
})

function onKeyDown(event: KeyboardEvent) {
  if (event.code === 'Enter' || event.code === 'NumpadEnter') {
    designerService.applyTheme(appState.designer.theme)
    event.preventDefault()
  }
}
function onColorSchemeChange(value: unknown) {
  if (value === 'cs-0') {
    EventBus.emit('dark-mode-toggle', {
      dark: false,
    })
  }
  else if (value === 'cs-1') {
    EventBus.emit('dark-mode-toggle', {
      dark: true,
    })
  }
}
function camelCaseToSpaces(val: string) {
  return val.replace(/([a-z])([A-Z])/g, '$1 $2')
}
function capitalize(str: string) {
  if (typeof str !== 'string' || str.length === 0) {
    return str
  }
  return str.charAt(0).toUpperCase() + str.slice(1)
}
function isObject(val: unknown): val is Record<string, unknown> {
  return val !== null && typeof val === 'object'
}
function getPrimitives(obj: Record<string, unknown>) {
  const primitives: Record<string, unknown> = {}
  for (const key in obj) {
    if (Object.hasOwn(obj, key) && !isObject(obj[key])) {
      primitives[key] = obj[key]
    }
  }
  return primitives
}
function getObjects(obj: Record<string, unknown>) {
  const objects: Record<string, Record<string, unknown>> = {}
  const keys = Object.keys(obj).filter((key: string) => isObject(obj[key]))
  keys.sort((a: string, b: string) => {
    const indexA = SEMANTIC_ORDER.indexOf(a)
    const indexB = SEMANTIC_ORDER.indexOf(b)
    const orderA = indexA === -1
      ? SEMANTIC_ORDER.length
      : indexA
    const orderB = indexB === -1
      ? SEMANTIC_ORDER.length
      : indexB
    return orderA - orderB
  })
  for (const key of keys) {
    objects[key] = obj[key] as Record<string, unknown>
  }
  return objects
}
</script>

<template>
  <section>
    <Accordion :value="['0', '1']" multiple>
      <AccordionPanel value="0">
        <AccordionHeader>Common</AccordionHeader>
        <AccordionContent>
          <div>
            <form class="flex flex-col gap-3" @keydown="onKeyDown">
              <Fieldset v-if="hasCommonPrimitives" legend="General" :toggleable="true">
                <div class="grid grid-cols-4 gap-x-2 gap-y-3">
                  <template v-for="(value, name) in commonPrimitives" :key="name">
                    <DesignTokenField v-model="tokens[name]" :name="name" :label="camelCaseToSpaces(name)" />
                  </template>
                </div>
              </Fieldset>
              <Fieldset v-for="(value, name) in commonObjects" :key="name" :legend="capitalize(camelCaseToSpaces(name))" :toggleable="true">
                <DesignSemanticSection :path="name" root />
              </Fieldset>
            </form>
          </div>
        </AccordionContent>
      </AccordionPanel>

      <AccordionPanel value="1">
        <AccordionHeader>Color Scheme</AccordionHeader>
        <AccordionContent>
          <Tabs :value="activeColorScheme" @update:value="onColorSchemeChange">
            <TabList>
              <Tab value="cs-0">
                Light
              </Tab>
              <Tab value="cs-1">
                Dark
              </Tab>
            </TabList>
            <TabPanels class="px-0!">
              <TabPanel value="cs-0">
                <form class="flex flex-col gap-3" @keydown="onKeyDown">
                  <Fieldset v-if="hasLightPrimitives" legend="General" :toggleable="true">
                    <div class="grid grid-cols-4 gap-x-2 gap-y-3">
                      <template v-for="(value, name) in lightPrimitives" :key="name">
                        <DesignTokenField v-model="lightTokens[name]" :name="name" :label="camelCaseToSpaces(name)" />
                      </template>
                    </div>
                  </Fieldset>
                  <Fieldset v-for="(value, name) in lightObjects" :key="name" :legend="capitalize(camelCaseToSpaces(name))" :toggleable="true">
                    <DesignSemanticSection :path="`colorScheme.light.${name}`" root switchable />
                  </Fieldset>
                </form>
              </TabPanel>
              <TabPanel value="cs-1">
                <form class="flex flex-col gap-3" @keydown="onKeyDown">
                  <Fieldset v-if="hasDarkPrimitives" legend="General" :toggleable="true">
                    <div class="grid grid-cols-4 gap-x-2 gap-y-3">
                      <template v-for="(value, name) in darkPrimitives" :key="name">
                        <DesignTokenField v-model="darkTokens[name]" :name="name" :label="camelCaseToSpaces(name)" />
                      </template>
                    </div>
                  </Fieldset>
                  <Fieldset v-for="(value, name) in darkObjects" :key="name" :legend="capitalize(camelCaseToSpaces(name))" :toggleable="true">
                    <DesignSemanticSection :path="`colorScheme.dark.${name}`" root switchable />
                  </Fieldset>
                </form>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </AccordionContent>
      </AccordionPanel>
    </Accordion>
  </section>
</template>
