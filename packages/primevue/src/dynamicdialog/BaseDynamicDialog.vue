<script>
import BaseComponent from '@primevue/core/basecomponent'
import DynamicDialogStyle from 'primevue/dynamicdialog/style'

export default {
  name: 'BaseDynamicDialog',
  extends: BaseComponent,
  provide() {
    return {
      $pcDynamicDialog: this,
      $parentInstance: this,
    }
  },
  props: {},
  style: DynamicDialogStyle,
}
</script>
