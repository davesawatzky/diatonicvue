<script>
import BaseComponent from '@primevue/core/basecomponent'
import ChartStyle from 'primevue/chart/style'

export default {
  name: 'BaseChart',
  extends: BaseComponent,
  provide() {
    return {
      $pcChart: this,
      $parentInstance: this,
    }
  },
  props: {
    type: String,
    data: null,
    options: null,
    plugins: null,
    width: {
      type: Number,
      default: 300,
    },
    height: {
      type: Number,
      default: 150,
    },
    canvasProps: {
      type: null,
      default: null,
    },
  },
  style: ChartStyle,
}
</script>
