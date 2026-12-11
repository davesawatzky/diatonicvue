<script>
import Drawer from 'primevue/drawer'

// Drawer is a `<script setup>` component. Vue does NOT inherit `setup()`
// through `extends` (props/emits/render/lifecycle are inherited, setup is not —
// runtime-core reads `setup` from the raw component type only), so the
// deprecated alias delegates to Drawer's setup explicitly to keep its
// bindings (containerVisible, hide, ...) on the instance.
export default {
  name: 'Sidebar',
  extends: Drawer,
  setup(props, context) {
    return Drawer.setup(props, context)
  },
  mounted() {
    console.warn('Deprecated since v4. Use Drawer component instead.')
  },
}
</script>
