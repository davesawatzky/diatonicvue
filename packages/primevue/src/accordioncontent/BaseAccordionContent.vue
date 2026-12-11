<script>
import BaseComponent from '@primevue/core/basecomponent'
import AccordionContentStyle from 'primevue/accordioncontent/style'

export default {
  name: 'BaseAccordionContent',
  extends: BaseComponent,
  provide() {
    return {
      $pcAccordionContent: this,
      $parentInstance: this,
    }
  },
  props: {
    as: {
      type: [String, Object],
      default: 'DIV',
    },
    asChild: {
      type: Boolean,
      default: false,
    },
  },
  style: AccordionContentStyle,
}
</script>
