<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import DocCopyMarkdown from './DocCopyMarkdown.vue'

defineProps([
  'title',
  'header',
  'description',
  'componentDocs',
  'apiDocs',
  'className',
  'ptTabComponent',
  'themingDocs',
])

const route = useRoute()

const tab = ref(0)

function getComponentName() {
  // Extract component name from route
  const path = route.path
  const segments = path.split('/').filter(Boolean)
  return segments[segments.length - 1] || undefined
}

onMounted(() => {
  tab.value = route.hash.includes('api')
    ? 1
    : route.hash.includes('theming')
      ? 2
      : route.hash.includes('pt')
        ? 3
        : 0
})
</script>

<template>
  <div class="doc-component" :class="[className]">
    <Head>
      <Title>{{ title }}</Title>
      <Meta name="description" :content="description" />
    </Head>

    <ul class="doc-tabmenu">
      <li :class="{ 'doc-tabmenu-active': tab === 0 }">
        <button type="button" @click="tab = 0">
          FEATURES
        </button>
      </li>
      <li :class="{ 'doc-tabmenu-active': tab === 1 }">
        <button type="button" @click="tab = 1">
          API
        </button>
      </li>
      <li v-if="themingDocs" :class="{ 'doc-tabmenu-active': tab === 2 }">
        <button type="button" @click="tab = 2">
          THEMING
        </button>
      </li>
      <li v-if="ptTabComponent" :class="{ 'doc-tabmenu-active': tab === 3 }">
        <button type="button" @click="tab = 3">
          PASS THROUGH
        </button>
      </li>
    </ul>

    <div class="doc-tabpanels">
      <div v-show="tab === 0" class="doc-tabpanel">
        <div class="doc-main">
          <div class="doc-intro">
            <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
              <div class="flex-1">
                <h1>{{ header }}</h1>
                <p>{{ description }}</p>
              </div>
              <DocCopyMarkdown :component-name="getComponentName()" class="flex-shrink-0" />
            </div>
          </div>
          <DocSections :docs="componentDocs" />
        </div>
        <DocSectionNav :docs="componentDocs" />
      </div>

      <div v-show="tab === 1" class="doc-tabpanel">
        <DocApiSection :doc="apiDocs" :header="header" />
      </div>

      <div v-if="tab === 2" class="doc-tabpanel">
        <component :is="{ ...themingDocs }" />
      </div>

      <div v-if="tab === 3" class="doc-tabpanel">
        <component :is="{ ...ptTabComponent }" />
      </div>
    </div>
  </div>
</template>
