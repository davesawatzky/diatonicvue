<script>
import BaseComponent from '@primevue/core/basecomponent'
import ScrollTopStyle from 'primevue/scrolltop/style'

export default {
  name: 'BaseScrollTop',
  extends: BaseComponent,
  provide() {
    return {
      $pcScrollTop: this,
      $parentInstance: this,
    }
  },
  props: {
    target: {
      type: String,
      default: 'window',
    },
    threshold: {
      type: Number,
      default: 400,
    },
    icon: {
      type: String,
      default: undefined,
    },
    behavior: {
      type: String,
      default: 'smooth',
    },
    buttonProps: {
      type: Object,
      default: () => {
        return { rounded: true }
      },
    },
  },
  style: ScrollTopStyle,
}
</script>
