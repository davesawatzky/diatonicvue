<script>
import Select from 'primevue/select'

// Select is a `<script setup>` component. Vue does NOT inherit `setup()`
// through `extends` (props/emits/render/lifecycle are inherited, setup is not —
// runtime-core reads `setup` from the raw component type only), so the
// deprecated alias delegates to Select's setup explicitly to keep its
// bindings (filterValue, overlayVisible, show, hide, ...) on the instance.
export default {
  name: 'Dropdown',
  extends: Select,
  setup(props, context) {
    return Select.setup(props, context)
  },
  mounted() {
    console.warn('Deprecated since v4. Use Select component instead.')
  },
}
</script>
