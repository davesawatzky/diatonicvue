<script setup lang="ts">
import { useToast } from 'diatonicvue/usetoast'
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps({
  componentName: {
    type: String,
    default: null,
  },
  docType: {
    type: String,
    default: 'component',
  },
})
const route = useRoute()
const toast = useToast()

const markdownContent = ref('')
const menuItems = ref([
  {
    label: 'Copy Markdown Link',
    icon: 'di di-link',
    command: () => copyMarkdownLink(),
  },
  {
    label: 'Open in GitHub',
    icon: 'di di-github',
    command: () => openGithub(),
  },
  {
    label: 'Open in ChatGPT',
    icon: 'di di-comments',
    command: () => openChatGPT(),
  },
  {
    label: 'Open in Claude',
    icon: 'di di-comment',
    command: () => openClaude(),
  },
])

const baseUrl = computed(() => {
  if (typeof window !== 'undefined') {
    return window.location.origin
  }
  return 'https://diatonic.io'
})
const pageName = computed(() => {
  const segments = route.path.split('/').filter(Boolean)
  return segments[segments.length - 1] || segments[0]
})
const markdownLink = computed(() => {
  if (props.docType === 'page') {
    return `${baseUrl.value}/llms/pages/${pageName.value}.md`
  }
  // For components, use the llms/components path
  return `${baseUrl.value}/llms/components/${pageName.value}.md`
})
const githubLink = computed(() => {
  const name = props.componentName || pageName.value
  if (name) {
    if (props.docType === 'page') {
      const fullPath = route.path.split('/').filter(Boolean).join('/')
      return `https://github.com/davesawatzky/diatonicvue/tree/master/apps/showcase/pages/${fullPath}/`
    }
    return `https://github.com/davesawatzky/diatonicvue/tree/master/apps/showcase/doc/${name}/`
  }
  return 'https://github.com/davesawatzky/diatonicvue/tree/master/apps/showcase/'
})
const chatGPTLink = computed(() => {
  const urlMessage = `Read ${markdownLink.value}, I want to ask questions about it.`
  const encodedUrlMessage = encodeURIComponent(urlMessage)
  return `https://chatgpt.com/?hints=search&q=${encodedUrlMessage}`
})
const claudeLink = computed(() => {
  const urlMessage = `Read ${markdownLink.value}, I want to ask questions about it.`
  const encodedUrlMessage = encodeURIComponent(urlMessage)
  return `https://claude.ai/new?q=${encodedUrlMessage}`
})

async function loadMarkdownContent() {
  // Try with $fetch first (Nuxt's fetch wrapper)
  try {
    markdownContent.value = await $fetch(markdownLink.value, {
      responseType: 'text',
    })
    return
  }
  catch (error) {
    // Fallback to regular fetch
  }
  try {
    const response = await fetch(markdownLink.value)
    if (response.ok) {
      markdownContent.value = await response.text()
    }
  }
  catch (error) {
    console.error('Failed to load markdown content:', error)
  }
}
async function copyMarkdown() {
  try {
    // Load markdown content on-demand if not already loaded
    if (!markdownContent.value) {
      await loadMarkdownContent()
    }
    if (!markdownContent.value) {
      console.warn('No markdown content to copy')
      toast.add({
        severity: 'error',
        summary: 'Load Failed',
        detail: 'Failed to load markdown content. Please try again.',
        life: 3000,
      })
      return
    }
    await navigator.clipboard.writeText(markdownContent.value)
    toast.add({
      severity: 'success',
      summary: 'Copied',
      detail: 'Markdown content copied to clipboard',
      life: 2000,
    })
  }
  catch (error) {
    console.error('Failed to copy markdown:', error)
    toast.add({
      severity: 'error',
      summary: 'Copy Failed',
      detail: `Failed to copy: ${(error as Error).message}`,
      life: 3000,
    })
  }
}
async function copyMarkdownLink() {
  try {
    await navigator.clipboard.writeText(markdownLink.value)
    toast.add({
      severity: 'success',
      summary: 'Link Copied',
      detail: 'Markdown link copied to clipboard',
      life: 2000,
    })
  }
  catch (error) {
    console.error('Failed to copy link:', error)
    toast.add({
      severity: 'error',
      summary: 'Copy Failed',
      detail: `Failed to copy link: ${(error as Error).message}`,
      life: 3000,
    })
  }
}
function openGithub() {
  window.open(githubLink.value, '_blank', 'noopener,noreferrer')
}
function openChatGPT() {
  window.open(chatGPTLink.value, '_blank', 'noopener,noreferrer')
}
function openClaude() {
  window.open(claudeLink.value, '_blank', 'noopener,noreferrer')
}

onMounted(() => {
  // Markdown content is loaded on-demand when user clicks "Copy Markdown"
})
</script>

<template>
  <div class="doc-copy-markdown">
    <SplitButton label="Copy Markdown" icon="di di-copy" severity="secondary" outlined :model="menuItems" @click="copyMarkdown" />
  </div>
</template>

<style scoped>
.doc-copy-markdown {
    position: relative;
}
</style>
