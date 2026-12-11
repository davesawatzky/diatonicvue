<script>
import BaseEditableHolder from '@primevue/core/baseeditableholder'
import EditorStyle from 'primevue/editor/style'

export default {
  name: 'BaseEditor',
  extends: BaseEditableHolder,
  provide() {
    return {
      $pcEditor: this,
      $parentInstance: this,
    }
  },
  props: {
    placeholder: String,
    readonly: Boolean,
    formats: Array,
    editorStyle: null,
    modules: null,
  },
  style: EditorStyle,
}
</script>
