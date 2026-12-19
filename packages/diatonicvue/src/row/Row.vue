<script setup lang="ts">
import type { HelperSet } from '@diatonicvue/core/utils'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { inject, onMounted, onUnmounted } from 'vue'

// Render-null registration stub — see Column.vue for the rationale of the
// explicit `render: () => null` (no template block in <script setup>).
// NB: the original declares no `inheritAttrs: false` and no `style` option —
// mirrored exactly (RowStyle stays a public export, unused by the component).
defineOptions({
  name: 'Row',
  render: () => null,
})

const props = defineProps({
  ...baseComponentProps,
})

const base = useBaseComponent(props)

// Original: `inject: ['$rows']` (array form, no default — TableHeader and
// TableFooter provide it; Vue dev-warns when missing, the `?.` calls below
// handle the absence) + `mounted()`/`unmounted()` add/delete `this.$` (the
// internal instance — registered here as `base.instance`).
const $rows = inject<HelperSet | undefined>('$rows')

onMounted(() => {
  $rows?.add(base.instance)
})

onUnmounted(() => {
  $rows?.delete(base.instance)
})
</script>
