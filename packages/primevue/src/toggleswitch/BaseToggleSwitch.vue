<script>
import BaseEditableHolder from '@primevue/core/baseeditableholder'
import ToggleSwitchStyle from 'primevue/toggleswitch/style'

export default {
  name: 'BaseToggleSwitch',
  extends: BaseEditableHolder,
  provide() {
    return {
      $pcToggleSwitch: this,
      $parentInstance: this,
    }
  },
  props: {
    trueValue: {
      type: null,
      default: true,
    },
    falseValue: {
      type: null,
      default: false,
    },
    readonly: {
      type: Boolean,
      default: false,
    },
    tabindex: {
      type: Number,
      default: null,
    },
    inputId: {
      type: String,
      default: null,
    },
    inputClass: {
      type: [String, Object],
      default: null,
    },
    inputStyle: {
      type: Object,
      default: null,
    },
    ariaLabelledby: {
      type: String,
      default: null,
    },
    ariaLabel: {
      type: String,
      default: null,
    },
  },
  style: ToggleSwitchStyle,
}
</script>
