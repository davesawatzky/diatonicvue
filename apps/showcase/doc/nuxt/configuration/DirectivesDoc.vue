<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
diatonicvue: {
    directives: {
        include: ['Ripple', 'Tooltip']
    }
}
`,
})
const code2 = ref({
  basic: `
diatonicvue: {
    directives: {
        include: '*',
        exclude: ['Ripple']
    }
}
`,
})
const code3 = ref({
  basic: `
diatonicvue: {
    directives: {
        prefix: 'p'
        include: ['Ripple', 'Tooltip']    /* Used as v-pripple and v-ptooltip */
    }
}
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>When <i>autoImport</i> is disabled, use the <i>include</i> and <i>exclude</i> for manual registration.</p>
    <p>The names of the directives to import and register are provided using the <i>include</i> property. When the value is ignored or set using the <i>*</i> alias, all of the directives are registered.</p>
    <DocSectionCode :code="code1" import-code hide-toggle-code hide-stack-blitz />
    <p>Similar to components, certain directives can be excluded and name registration can be customized.</p>
    <DocSectionCode :code="code2" import-code hide-toggle-code hide-stack-blitz />
    <DocSectionCode :code="code3" import-code hide-toggle-code hide-stack-blitz />
  </DocSectionText>
</template>
