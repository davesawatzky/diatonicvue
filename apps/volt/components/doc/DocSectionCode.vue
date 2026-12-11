<script>
export default {
  props: {
    code: {
      type: null,
      default: null,
    },
    lang: {
      type: String,
      default: null,
    },
  },
  methods: {
    async copyCode() {
      await navigator.clipboard.writeText(this.code)
    },
  },
}
</script>

<template>
  <div class="doc-section-code">
    <div class="doc-section-code-buttons">
      <button type="button" class="h-8 w-8 p-0 inline-flex items-center justify-center" @click="copyCode">
        <i class="pi pi-copy" />
      </button>
    </div>

    <div dir="ltr">
      <template v-if="!lang">
        <pre v-code><code>{{ code }}
</code></pre>
      </template>

      <template v-else-if="lang === 'script'">
        <pre v-code.script><code>
{{ code }}
</code></pre>
      </template>

      <template v-else-if="lang === 'bash'">
        <pre v-code.bash><code>
{{ code }}
</code></pre>
      </template>
    </div>
  </div>
</template>
