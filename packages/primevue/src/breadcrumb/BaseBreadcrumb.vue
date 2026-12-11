<script>
import BaseComponent from '@primevue/core/basecomponent'
import BreadcrumbStyle from 'primevue/breadcrumb/style'

export default {
  name: 'BaseBreadcrumb',
  extends: BaseComponent,
  provide() {
    return {
      $pcBreadcrumb: this,
      $parentInstance: this,
    }
  },
  props: {
    model: {
      type: Array,
      default: null,
    },
    home: {
      type: null,
      default: null,
    },
  },
  style: BreadcrumbStyle,
}
</script>
