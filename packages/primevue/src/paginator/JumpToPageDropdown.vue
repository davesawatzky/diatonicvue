<script>
import BaseComponent from '@primevue/core/basecomponent'
import Select from 'primevue/select'

export default {
  name: 'JumpToPageDropdown',
  hostName: 'Paginator',
  components: {
    JTPSelect: Select,
  },
  extends: BaseComponent,
  props: {
    page: Number,
    pageCount: Number,
    disabled: Boolean,
    templates: null,
  },
  emits: ['page-change'],
  computed: {
    pageOptions() {
      const opts = []

      for (let i = 0; i < this.pageCount; i++) {
        opts.push({
          label: String(i + 1),
          value: i,
        })
      }

      return opts
    },
  },
  methods: {
    onChange(value) {
      this.$emit('page-change', value)
    },
  },
}
</script>

<template>
  <JTPSelect
    :model-value="page"
    :options="pageOptions"
    option-label="label"
    option-value="value"
    :class="cx('pcJumpToPageDropdown')"
    :disabled="disabled"
    :unstyled="unstyled"
    :pt="ptm('pcJumpToPageDropdown')"
    data-pc-group-section="pagedropdown"
    @update:model-value="onChange($event)"
  >
    <template v-if="templates.jumptopagedropdownicon" #dropdownicon="slotProps">
      <component :is="templates.jumptopagedropdownicon" :class="slotProps.class" />
    </template>
  </JTPSelect>
</template>
