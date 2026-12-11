<script>
import BaseComponent from '@primevue/core/basecomponent'
import PanelMenuStyle from 'primevue/panelmenu/style'

export default {
  name: 'BasePanelMenu',
  extends: BaseComponent,
  provide() {
    return {
      $pcPanelMenu: this,
      $parentInstance: this,
    }
  },
  props: {
    model: {
      type: Array,
      default: null,
    },
    expandedKeys: {
      type: Object,
      default: null,
    },
    multiple: {
      type: Boolean,
      default: false,
    },
    tabindex: {
      type: Number,
      default: 0,
    },
  },
  style: PanelMenuStyle,
}
</script>
