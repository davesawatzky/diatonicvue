<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
import { createApp } from "vue";
import DiatonicVue from "diatonicvue/config";
import { usePassThrough } from "diatonicvue/passthrough";
import BasePreset from "./basepreset";

const app = createApp(App);

const CustomPreset = usePassThrough(
    BasePreset,
    {
        panel: {
            title: {
                class: ['leading-none font-light text-2xl']
            }
        }
    },
    {
        mergeSections: true,
        mergeProps: false
    }
);

app.use(DiatonicVue, { unstyled: true, pt: CustomPreset });
`,
})
const code2 = ref({
  basic: `
const CustomPreset = usePassThrough(
    BasePreset,
    {
        panel: {
            header: 'my_panel_header'
        }
    },
    { mergeSections: true, mergeProps: false }
);

// Output:
// panel.header.class => 'my_panel_header'
// panel.title.class => Tailwind.panel.title.class
`,
})
const code3 = ref({
  basic: `
const CustomPreset = usePassThrough(
    BasePreset,
    {
        panel: {
            header: 'my_panel_header'
        }
    },
    { mergeSections: true, mergeProps: true }
);

// Output:
// panel.header.class => [Tailwind.panel.header.class, 'my_panel_header']
// panel.title.class => Tailwind.panel.title.class
`,
})
const code4 = ref({
  basic: `
const CustomPreset = usePassThrough(
    BasePreset,
    {
        panel: {
            header: 'my_panel_header'
        }
    },
    { mergeSections: false, mergeProps: true }
);

// Output:
// panel.header.class => [Tailwind.panel.header.class, 'my_panel_header']
// panel.title.class => undefined
`,
})
const code5 = ref({
  basic: `
const CustomPreset = usePassThrough(
    BasePreset,
    {
        panel: {
            header: 'my_panel_header'
        }
    },
    { mergeSections: false, mergeProps: false }
);

// Output:
// panel.header.class => 'my_panel_header'
// panel.title.class => undefined
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>An existing pass through configuration is customized with the <i>usePassThrough</i> utility. The first parameter is the object to customize, the second parameter is the customizations and the final parameter is the merge strategy.</p>
    <DocSectionCode :code="code1" hide-toggle-code import-code hide-stack-blitz />
    <p>
      The <i>mergeSections</i> defines whether the sections from the main configuration gets added and the <i>mergeProps</i> controls whether to override or merge the defined props. Defaults are <i>true</i> for <i>mergeSections</i> and
      <i>false</i> for <i>mergeProps</i>.
    </p>
    <DocSectionCode :code="code2" hide-toggle-code import-code hide-stack-blitz />
    <DocSectionCode :code="code3" hide-toggle-code import-code hide-stack-blitz />
    <DocSectionCode :code="code4" hide-toggle-code import-code hide-stack-blitz />
    <DocSectionCode :code="code5" hide-toggle-code import-code hide-stack-blitz />
  </DocSectionText>
</template>
