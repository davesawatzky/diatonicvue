<script>
import BaseComponent from '@primevue/core/basecomponent'
import ToolbarStyle from 'primevue/toolbar/style'

export default {
  name: 'BaseToolbar',
  extends: BaseComponent,
  provide() {
    return {
      $pcToolbar: this,
      $parentInstance: this,
    }
  },
  props: {
    ariaLabelledby: {
      type: String,
      default: null,
    },
  },
  style: ToolbarStyle,
}
</script>
