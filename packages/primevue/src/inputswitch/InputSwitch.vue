<script>
import ToggleSwitch from 'primevue/toggleswitch'

// ToggleSwitch is a `<script setup>` component. Vue does NOT inherit `setup()`
// through `extends` (props/emits/render/lifecycle are inherited, setup is not —
// runtime-core reads `setup` from the raw component type only), so the
// deprecated alias delegates to ToggleSwitch's setup explicitly to keep its
// bindings (d_value, checked, onChange, ...) on the instance.
export default {
  name: 'InputSwitch',
  extends: ToggleSwitch,
  setup(props, context) {
    return ToggleSwitch.setup(props, context)
  },
  mounted() {
    console.warn('Deprecated since v4. Use ToggleSwitch component instead.')
  },
}
</script>
