<script>
import BaseComponent from '@primevue/core/basecomponent'
import InlineMessageStyle from 'primevue/inlinemessage/style'

export default {
  name: 'BaseInlineMessage',
  extends: BaseComponent,
  provide() {
    return {
      $pcInlineMessage: this,
      $parentInstance: this,
    }
  },
  props: {
    severity: {
      type: String,
      default: 'error',
    },
    icon: {
      type: String,
      default: undefined,
    },
  },
  style: InlineMessageStyle,
}
</script>
