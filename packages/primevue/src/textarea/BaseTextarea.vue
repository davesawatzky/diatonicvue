<script>
import BaseInput from '@primevue/core/baseinput'
import TextareaStyle from 'primevue/textarea/style'

export default {
  name: 'BaseTextarea',
  extends: BaseInput,
  provide() {
    return {
      $pcTextarea: this,
      $parentInstance: this,
    }
  },
  props: {
    autoResize: Boolean,
  },
  style: TextareaStyle,
}
</script>
