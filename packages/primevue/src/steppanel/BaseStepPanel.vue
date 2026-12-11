<script>
import BaseComponent from '@primevue/core/basecomponent'
import StepPanelStyle from 'primevue/steppanel/style'

export default {
  name: 'BaseStepPanel',
  extends: BaseComponent,
  provide() {
    return {
      $pcStepPanel: this,
      $parentInstance: this,
    }
  },
  props: {
    value: {
      type: [String, Number],
      default: undefined,
    },
    asChild: {
      type: Boolean,
      default: false,
    },
    as: {
      type: [String, Object],
      default: 'DIV',
    },
  },
  style: StepPanelStyle,
}
</script>
