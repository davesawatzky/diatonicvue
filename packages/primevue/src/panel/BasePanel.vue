<script>
import BaseComponent from '@primevue/core/basecomponent'
import PanelStyle from 'primevue/panel/style'

export default {
  name: 'BasePanel',
  extends: BaseComponent,
  provide() {
    return {
      $pcPanel: this,
      $parentInstance: this,
    }
  },
  props: {
    header: String,
    toggleable: Boolean,
    collapsed: Boolean,
    toggleButtonProps: {
      type: Object,
      default: () => {
        return {
          severity: 'secondary',
          text: true,
          rounded: true,
        }
      },
    },
  },
  style: PanelStyle,
}
</script>
