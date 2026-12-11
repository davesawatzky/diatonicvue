<script>
import BaseComponent from '@primevue/core/basecomponent'
import AccordionHeaderStyle from 'primevue/accordionheader/style'

export default {
  name: 'BaseAccordionHeader',
  extends: BaseComponent,
  provide() {
    return {
      $pcAccordionHeader: this,
      $parentInstance: this,
    }
  },
  props: {
    as: {
      type: [String, Object],
      default: 'BUTTON',
    },
    asChild: {
      type: Boolean,
      default: false,
    },
  },
  style: AccordionHeaderStyle,
}
</script>
