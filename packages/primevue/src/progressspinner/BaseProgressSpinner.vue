<script>
import BaseComponent from '@primevue/core/basecomponent'
import ProgressSpinnerStyle from 'primevue/progressspinner/style'

export default {
  name: 'BaseProgressSpinner',
  extends: BaseComponent,
  provide() {
    return {
      $pcProgressSpinner: this,
      $parentInstance: this,
    }
  },
  props: {
    strokeWidth: {
      type: String,
      default: '2',
    },
    fill: {
      type: String,
      default: 'none',
    },
    animationDuration: {
      type: String,
      default: '2s',
    },
  },
  style: ProgressSpinnerStyle,
}
</script>
