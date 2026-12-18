<script setup lang="ts">
import { onMounted } from 'vue'
import News from '@/assets/data/news.json'

const { layoutState } = useVoltLayout()

onMounted(() => {
  const itemString = localStorage.getItem(layoutState.storageKey)

  if (itemString) {
    const item = JSON.parse(itemString)

    if (!item.hiddenNews || item.hiddenNews !== News.id) {
      layoutState.newsActive = true
      layoutState.announcement = News
    }
    else {
      layoutState.newsActive = false
    }
  }
  else {
    layoutState.announcement = News
    layoutState.newsActive = true
  }
})

function onClose() {
  layoutState.newsActive = false
  const item = {
    hiddenNews: layoutState.announcement!.id,
  }

  localStorage.setItem(layoutState.storageKey, JSON.stringify(item))
}
</script>

<template>
  <div v-if="layoutState.newsActive" class="layout-news">
    <div class="layout-news-container">
      <i />
      <div class="layout-news-content">
        <span class="layout-news-text">{{ layoutState.announcement?.content }}</span>
        <a v-if="layoutState.announcement?.linkHref" class="layout-news-link" :href="layoutState.announcement?.linkHref">{{ layoutState.announcement?.linkText }}</a>
      </div>
      <a class="layout-news-close" @click="onClose">
        <span class="di di-times" />
      </a>
    </div>
  </div>
</template>
