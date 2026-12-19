<script setup lang="ts">
const code1 = ref(`
<template #dropdownicon>
    <ArrowDownIcon class="text-primary"/>
</template>
`)

const code2 = ref(`import ArrowDownIcon from '@diatonicvue/icons/arrowdown';
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      <a href="https://diatonicvue.org/icons">DiatonicIcons</a> is the default icon library of DiatonicVue with over 250 open source icons. Volt uses the DiatonicIcons as Vue components instead of the font icons format to avoid
      importing the entire icon suite assets including the font files and styles. For example <i>ChevronDown</i> component is used instead of <i>di di-chevron-down</i>.
    </p>
    <p>An icon is customized with templating, example below changes the dropdown icon of a Select in <i>@/volt/select/index.vue</i>.</p>
  </DocSectionText>
  <DocSectionCode :code="code1" />
  <DocSectionCode :code="code2" lang="script" />
</template>
