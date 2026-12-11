<script>
import BaseComponent from '@primevue/core/basecomponent'
import ColumnGroupStyle from 'primevue/columngroup/style'

export default {
  name: 'BaseColumnGroup',
  extends: BaseComponent,
  provide() {
    return {
      $pcColumnGroup: this,
      $parentInstance: this,
    }
  },
  props: {
    type: {
      type: String,
      default: null,
    },
  },
  style: ColumnGroupStyle,
}
</script>
