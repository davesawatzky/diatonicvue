<script>
import BaseComponent from '@primevue/core/basecomponent'
import InputIconStyle from 'primevue/inputicon/style'

export default {
  name: 'BaseInputIcon',
  extends: BaseComponent,
  style: InputIconStyle,
  provide() {
    return {
      $pcInputIcon: this,
      $parentInstance: this,
    }
  },
  props: {
    class: null,
  },
}
</script>
