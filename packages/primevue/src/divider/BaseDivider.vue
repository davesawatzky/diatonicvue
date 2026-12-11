<script>
import BaseComponent from '@primevue/core/basecomponent'
import DividerStyle from 'primevue/divider/style'

export default {
  name: 'BaseDivider',
  extends: BaseComponent,
  provide() {
    return {
      $pcDivider: this,
      $parentInstance: this,
    }
  },
  props: {
    align: {
      type: String,
      default: null,
    },
    layout: {
      type: String,
      default: 'horizontal',
    },
    type: {
      type: String,
      default: 'solid',
    },
  },
  style: DividerStyle,
}
</script>
