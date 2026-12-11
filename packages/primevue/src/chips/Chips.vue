<script>
import InputChips from 'primevue/inputchips'

// InputChips is a `<script setup>` component. Vue does NOT inherit `setup()`
// through `extends` (props/emits/render/lifecycle are inherited, setup is not —
// runtime-core reads `setup` from the raw component type only), so the
// deprecated alias delegates to InputChips' setup explicitly to keep its
// bindings (inputValue, focused, addItem, ...) on the instance.
export default {
  name: 'Chips',
  extends: InputChips,
  setup(props, context) {
    return InputChips.setup(props, context)
  },
  mounted() {
    console.warn('Deprecated since v4. Use InputChips component instead.')
  },
}
</script>
