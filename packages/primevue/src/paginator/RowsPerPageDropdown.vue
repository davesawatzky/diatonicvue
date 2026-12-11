<script>
import BaseComponent from '@primevue/core/basecomponent'
import Select from 'primevue/select'

export default {
  name: 'RowsPerPageDropdown',
  hostName: 'Paginator',
  components: {
    RPPSelect: Select,
  },
  extends: BaseComponent,
  props: {
    options: Array,
    rows: Number,
    disabled: Boolean,
    templates: null,
  },
  emits: ['rows-change'],
  computed: {
    rowsOptions() {
      const opts = []

      if (this.options) {
        for (let i = 0; i < this.options.length; i++) {
          opts.push({
            label: String(this.options[i]),
            value: this.options[i],
          })
        }
      }

      return opts
    },
  },
  methods: {
    onChange(value) {
      this.$emit('rows-change', value)
    },
  },
}
</script>

<template>
  <RPPSelect
    :model-value="rows"
    :options="rowsOptions"
    option-label="label"
    option-value="value"
    :class="cx('pcRowPerPageDropdown')"
    :disabled="disabled"
    :unstyled="unstyled"
    :pt="ptm('pcRowPerPageDropdown')"
    data-pc-group-section="pagedropdown"
    @update:model-value="onChange($event)"
  >
    <template v-if="templates.rowsperpagedropdownicon" #dropdownicon="slotProps">
      <component :is="templates.rowsperpagedropdownicon" :class="slotProps.class" />
    </template>
  </RPPSelect>
</template>
