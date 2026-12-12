<script>
import DatePicker from 'primevue/datepicker'

// <script setup> components keep their logic inside the compiled `setup`
// option, and Vue reads `setup` from the RAW component definition — not the
// merged options — so `extends` alone cannot inherit it (props/emits/render
// do merge, but the setup never runs). Delegate explicitly instead; this is
// mode-agnostic: with non-inlined templates DatePicker's setup returns its
// bindings object, inlined (prod) builds return the render function — Vue's
// handleSetupResult accepts both.
export default {
  name: 'Calendar',
  extends: DatePicker,
  setup(props, ctx) {
    return DatePicker.setup(props, ctx)
  },
  mounted() {
    console.warn('Deprecated since v4. Use DatePicker component instead.')
  },
}
</script>
