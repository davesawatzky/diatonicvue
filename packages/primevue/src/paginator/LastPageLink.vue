<script>
import BaseComponent from '@primevue/core/basecomponent'
import AngleDoubleRightIcon from '@primevue/icons/angledoubleright'
import Ripple from 'primevue/ripple'

export default {
  name: 'LastPageLink',
  hostName: 'Paginator',
  components: {
    AngleDoubleRightIcon,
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
  <button v-ripple :class="cx('last')" type="button" v-bind="getPTOptions('last')" data-pc-group-section="pagebutton">
    <component :is="template || 'AngleDoubleRightIcon'" :class="cx('lastIcon')" v-bind="getPTOptions('lastIcon')" />
  </button>
</template>
