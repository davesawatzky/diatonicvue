<script>
import BaseComponent from '@primevue/core/basecomponent'
import Ripple from 'primevue/ripple'

export default {
  name: 'PageLinks',
  hostName: 'Paginator',
  directives: {
    ripple: Ripple,
  },
  extends: BaseComponent,
  inheritAttrs: false,
  props: {
    value: Array,
    page: Number,
  },
  emits: ['click'],
  methods: {
    getPTOptions(pageLink, key) {
      return this.ptm(key, {
        context: {
          active: pageLink === this.page,
        },
      })
    },
    onPageLinkClick(event, pageLink) {
      this.$emit('click', {
        originalEvent: event,
        value: pageLink,
      })
    },
    ariaPageLabel(value) {
      return this.$primevue.config.locale.aria
        ? this.$primevue.config.locale.aria.pageLabel.replace(/\{page\}/g, value)
        : undefined
    },
  },
}
</script>

<template>
  <span :class="cx('pages')" v-bind="ptm('pages')">
    <button
      v-for="pageLink of value"
      :key="pageLink"
      v-ripple
      :class="cx('page', { pageLink })"
      type="button"
      :aria-label="ariaPageLabel(pageLink)"
      :aria-current="pageLink - 1 === page ? 'page' : undefined"
      v-bind="getPTOptions(pageLink - 1, 'page')"
      :data-p-active="pageLink - 1 === page"
      @click="onPageLinkClick($event, pageLink)"
    >
      {{ pageLink }}
    </button>
  </span>
</template>
