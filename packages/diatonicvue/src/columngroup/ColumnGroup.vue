<script setup lang="ts">
import type { HelperSet } from '@diatonicvue/core/utils'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ColumnGroupStyle from 'diatonicvue/columngroup/style'
import { inject, onMounted, onUnmounted, provide } from 'vue'

// Render-null registration stub — see Column.vue for the rationale of the
// explicit `render: () => null` (no template block in <script setup>).
defineOptions({
  name: 'ColumnGroup',
  inheritAttrs: false,
  render: () => null,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseColumnGroup.vue props (verbatim — <script setup> has no props inheritance)
  type: {
    type: String,
    default: null,
  },
})

const base = useBaseComponent(props, {
  style: ColumnGroupStyle,
})

// Provide $pcColumnGroup and $parentInstance (mirroring BaseColumnGroup's provide topology)
provide('$pcColumnGroup', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// Original: `inject: ['$columnGroups']` (array form, no default — DataTable
// provides it, TreeTable does not; Vue dev-warns when missing, the `?.` calls
// below handle the absence) + `mounted()`/`unmounted()` add/delete `this.$`
// (the internal instance — registered here as `base.instance`).
const $columnGroups = inject<HelperSet | undefined>('$columnGroups')

onMounted(() => {
  $columnGroups?.add(base.instance)
})

onUnmounted(() => {
  $columnGroups?.delete(base.instance)
})
</script>
