<script>
import BaseComponent from '@primevue/core/basecomponent'
import AngleRightIcon from '@primevue/icons/angleright'
import Ripple from 'primevue/ripple'

export default {
  name: 'NextPageLink',
  hostName: 'Paginator',
  components: {
    AngleRightIcon,
  },
  directives: {
    ripple: Ripple,
  },
  extends: BaseComponent,
  props: {
    template: {
      type: Function,
      default: null,
    },
  },
  methods: {
    getPTOptions(key) {
      return this.ptm(key, {
        context: {
          disabled: this.$attrs.disabled,
        },
      })
    },
  },
}
</script>

<template>
  <button v-ripple :class="cx('next')" type="button" v-bind="getPTOptions('next')" data-pc-group-section="pagebutton">
    <component :is="template || 'AngleRightIcon'" :class="cx('nextIcon')" v-bind="getPTOptions('nextIcon')" />
  </button>
</template>
