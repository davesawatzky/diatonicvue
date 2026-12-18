<script setup lang="ts">
import { baseIconProps, useBaseIcon } from '@diatonicvue/icons/usebaseicon'

defineOptions({
  name: 'BaseIcon',
})

const props = defineProps({ ...baseIconProps })

// Renderless base retained for the `@diatonicvue/icons/baseicon` surface. The
// composable preserves BaseIcon's runtime behavior ($pcIcon/$parentInstance
// provides + BaseComponent machinery); pti() is not bound — no template.
useBaseIcon(props)
</script>
