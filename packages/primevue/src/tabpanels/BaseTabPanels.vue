<script>
import BaseComponent from '@primevue/core/basecomponent'
import TabPanelsStyle from 'primevue/tabpanels/style'

export default {
  name: 'BaseTabPanels',
  extends: BaseComponent,
  provide() {
    return {
      $pcTabPanels: this,
      $parentInstance: this,
    }
  },
  props: {},
  style: TabPanelsStyle,
}
</script>
