<script>
import BaseComponent from '@primevue/core/basecomponent'
import TabListStyle from 'primevue/tablist/style'

export default {
  name: 'BaseTabList',
  extends: BaseComponent,
  provide() {
    return {
      $pcTabList: this,
      $parentInstance: this,
    }
  },
  props: {},
  style: TabListStyle,
}
</script>
