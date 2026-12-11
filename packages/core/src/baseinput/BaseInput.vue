<script>
import BaseEditableHolder from '@primevue/core/baseeditableholder'

export default {
  name: 'BaseInput',
  extends: BaseEditableHolder,
  inject: {
    $parentInstance: {
      default: undefined,
    },
    $pcFluid: {
      default: undefined,
    },
  },
  props: {
    size: {
      type: String,
      default: null,
    },
    fluid: {
      type: Boolean,
      default: null,
    },
    variant: {
      type: String,
      default: null,
    },
  },
  computed: {
    $variant() {
      return this.variant ?? (this.$primevue.config.inputStyle || this.$primevue.config.inputVariant)
    },
    $fluid() {
      return this.fluid ?? !!this.$pcFluid
    },
    // @deprecated use $fluid instead
    hasFluid() {
      return this.$fluid
    },
  },
}
</script>
