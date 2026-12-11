<script>
import BaseComponent from '@primevue/core/basecomponent'
import SplitterPanelStyle from 'primevue/splitterpanel/style'

export default {
  name: 'BaseSplitterPanel',
  extends: BaseComponent,
  provide() {
    return {
      $pcSplitterPanel: this,
      $parentInstance: this,
    }
  },
  props: {
    size: {
      type: Number,
      default: null,
    },
    minSize: {
      type: Number,
      default: null,
    },
  },
  style: SplitterPanelStyle,
}
</script>
