<script>
import BaseComponent from '@primevue/core/basecomponent'
import AngleLeftIcon from '@primevue/icons/angleleft'
import Ripple from 'primevue/ripple'

export default {
  name: 'PrevPageLink',
  hostName: 'Paginator',
  components: {
    AngleLeftIcon,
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
  <button v-ripple :class="cx('prev')" type="button" v-bind="getPTOptions('prev')" data-pc-group-section="pagebutton">
    <component :is="template || 'AngleLeftIcon'" :class="cx('prevIcon')" v-bind="getPTOptions('prevIcon')" />
  </button>
</template>
