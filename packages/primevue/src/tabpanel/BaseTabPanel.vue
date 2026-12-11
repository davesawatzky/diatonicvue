<script>
import BaseComponent from '@primevue/core/basecomponent'
import TabPanelStyle from 'primevue/tabpanel/style'

export default {
  name: 'BaseTabPanel',
  extends: BaseComponent,
  provide() {
    return {
      $pcTabPanel: this,
      $parentInstance: this,
    }
  },
  props: {
    // in Tabs
    value: {
      type: [String, Number],
      default: undefined,
    },
    as: {
      type: [String, Object],
      default: 'DIV',
    },
    asChild: {
      type: Boolean,
      default: false,
    },
    // in TabView
    header: null,
    headerStyle: null,
    headerClass: null,
    headerProps: null,
    headerActionProps: null,
    contentStyle: null,
    contentClass: null,
    contentProps: null,
    disabled: Boolean,
  },
  style: TabPanelStyle,
}
</script>
