<script>
import BaseComponent from '@primevue/core/basecomponent'
import InputNumber from 'primevue/inputnumber'

export default {
  name: 'JumpToPageInput',
  hostName: 'Paginator',
  components: {
    JTPInput: InputNumber,
  },
  extends: BaseComponent,
  inheritAttrs: false,
  props: {
    page: Number,
    pageCount: Number,
    disabled: Boolean,
  },
  emits: ['page-change'],
  data() {
    return {
      d_page: this.page,
    }
  },
  computed: {
    inputArialabel() {
      return this.$primevue.config.locale.aria ? this.$primevue.config.locale.aria.jumpToPageInputLabel : undefined
    },
  },
  watch: {
    page(newValue) {
      this.d_page = newValue
    },
  },
  methods: {
    onChange(value) {
      if (value !== this.page) {
        this.d_page = value
        this.$emit('page-change', value - 1)
      }
    },
  },
}
</script>

<template>
  <JTPInput ref="jtpInput" :model-value="d_page" :class="cx('pcJumpToPageInputText')" :aria-label="inputArialabel" :disabled="disabled" :unstyled="unstyled" :pt="ptm('pcJumpToPageInputText')" @update:model-value="onChange" />
</template>
