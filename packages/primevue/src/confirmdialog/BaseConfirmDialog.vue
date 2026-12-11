<script>
import BaseComponent from '@primevue/core/basecomponent'
import ConfirmDialogStyle from 'primevue/confirmdialog/style'

export default {
  name: 'BaseConfirmDialog',
  extends: BaseComponent,
  provide() {
    return {
      $pcConfirmDialog: this,
      $parentInstance: this,
    }
  },
  props: {
    group: String,
    breakpoints: {
      type: Object,
      default: null,
    },
    draggable: {
      type: Boolean,
      default: true,
    },
  },
  style: ConfirmDialogStyle,
}
</script>
