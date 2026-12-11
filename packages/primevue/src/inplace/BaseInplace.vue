<script>
import BaseComponent from '@primevue/core/basecomponent'
import InplaceStyle from 'primevue/inplace/style'

export default {
  name: 'BaseInplace',
  extends: BaseComponent,
  provide() {
    return {
      $pcInplace: this,
      $parentInstance: this,
    }
  },
  props: {
    active: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    displayProps: {
      type: null,
      default: null,
    },
  },
  style: InplaceStyle,
}
</script>
