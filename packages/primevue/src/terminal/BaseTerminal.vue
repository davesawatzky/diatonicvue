<script>
import BaseComponent from '@primevue/core/basecomponent'
import TerminalStyle from 'primevue/terminal/style'

export default {
  name: 'BaseTerminal',
  extends: BaseComponent,
  provide() {
    return {
      $pcTerminal: this,
      $parentInstance: this,
    }
  },
  props: {
    welcomeMessage: {
      type: String,
      default: null,
    },
    prompt: {
      type: String,
      default: null,
    },
  },
  style: TerminalStyle,
}
</script>
