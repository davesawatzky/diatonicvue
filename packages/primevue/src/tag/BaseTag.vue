<script>
import BaseComponent from '@primevue/core/basecomponent'
import TagStyle from 'primevue/tag/style'

export default {
  name: 'BaseTag',
  extends: BaseComponent,
  provide() {
    return {
      $pcTag: this,
      $parentInstance: this,
    }
  },
  props: {
    value: null,
    severity: null,
    rounded: Boolean,
    icon: String,
  },
  style: TagStyle,
}
</script>
