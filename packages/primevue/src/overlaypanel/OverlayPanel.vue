<script>
import Popover from 'primevue/popover'

// Popover is a `<script setup>` component. Vue does NOT inherit `setup()`
// through `extends` (props/emits/render/lifecycle are inherited, setup is not —
// runtime-core reads `setup` from the raw component type only), so the
// deprecated alias delegates to Popover's setup explicitly to keep its
// bindings (visible, show, hide, toggle, ...) on the instance.
export default {
  name: 'OverlayPanel',
  extends: Popover,
  setup(props, context) {
    return Popover.setup(props, context)
  },
  mounted() {
    console.warn('Deprecated since v4. Use Popover component instead.')
  },
}
</script>
