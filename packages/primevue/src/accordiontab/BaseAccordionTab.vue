<script>
import BaseComponent from '@primevue/core/basecomponent'
import AccordionTabStyle from 'primevue/accordiontab/style'

export default {
  name: 'BaseAccordionTab',
  extends: BaseComponent,
  provide() {
    return {
      $pcAccordionTab: this,
      $parentInstance: this,
    }
  },
  props: {
    header: null,
    headerStyle: null,
    headerClass: null,
    headerProps: null,
    headerActionProps: null,
    contentStyle: null,
    contentClass: null,
    contentProps: null,
    disabled: Boolean,
  },
  style: AccordionTabStyle,
}
</script>
