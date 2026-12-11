<script>
import BaseComponent from '@primevue/core/basecomponent'
import ConfirmPopupStyle from 'primevue/confirmpopup/style'

export default {
  name: 'BaseConfirmPopup',
  extends: BaseComponent,
  provide() {
    return {
      $pcConfirmPopup: this,
      $parentInstance: this,
    }
  },
  props: {
    group: String,
  },
  style: ConfirmPopupStyle,
}
</script>
