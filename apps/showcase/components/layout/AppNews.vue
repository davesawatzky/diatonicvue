<script setup lang="ts">
import { onMounted } from 'vue'
import News from '@/assets/data/news.json'
import { useAppState } from '@/composables/useAppState'

const appState = useAppState()

function onClose() {
  appState.newsActive = false
  const item = {
    hiddenNews: appState.announcement!.id,
  }
  localStorage.setItem(appState.storageKey, JSON.stringify(item))
}

onMounted(() => {
  const itemString = localStorage.getItem(appState.storageKey)
  if (itemString) {
    const item = JSON.parse(itemString)
    if (!item.hiddenNews || item.hiddenNews !== News.id) {
      appState.newsActive = true
      appState.announcement = News
    }
    else {
      appState.newsActive = false
    }
  }
  else {
    appState.announcement = News
    appState.newsActive = true
  }
})
</script>

<template>
  <div v-if="$appState.newsActive" class="layout-news" :style="$appState.announcement?.backgroundStyle">
    <div class="layout-news-container">
      <i />
      <div class="layout-news-content">
        <span class="layout-news-text" :style="$appState.announcement?.textStyle">{{ $appState.announcement?.content }}</span>
        <a v-if="$appState.announcement?.linkHref" class="layout-news-link" :href="$appState.announcement?.linkHref" :target="$appState.announcement?.target" rel="noopener noreferrer">{{ $appState.announcement?.linkText }}</a>
        <NuxtLink v-if="$appState.announcement?.to" :to="$appState.announcement?.to" class="layout-news-link">{{ $appState.announcement?.linkText }}</NuxtLink>
      </div>
      <a class="layout-news-close" :style="$appState.announcement?.textStyle" @click="onClose">
        <span class="di di-times" />
      </a>
    </div>
  </div>
</template>
