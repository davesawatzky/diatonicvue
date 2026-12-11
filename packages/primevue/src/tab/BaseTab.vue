<script>
import BaseComponent from '@primevue/core/basecomponent'
import TabStyle from 'primevue/tab/style'

export default {
  name: 'BaseTab',
  extends: BaseComponent,
  provide() {
    return {
      $pcTab: this,
      $parentInstance: this,
    }
  },
  props: {
    value: {
      type: [String, Number],
      default: undefined,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    as: {
      type: [String, Object],
      default: 'BUTTON',
    },
    asChild: {
      type: Boolean,
      default: false,
    },
  },
  style: TabStyle,
}
</script>
