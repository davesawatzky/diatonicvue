<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<Button type="button" label="Emails" badge="2" />
<Button type="button" label="Messages" icon="di di-users" badge="2" badgeSeverity="contrast" variant="outlined"  />
`,
  options: `
<template>
    <div class="card flex justify-center flex-wrap gap-4">
        <Button type="button" label="Emails" badge="2" />
        <Button type="button" label="Messages" icon="di di-users" badge="2" badgeSeverity="contrast" variant="outlined"  />
    </div>
</template>

<script>
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center flex-wrap gap-4">
        <Button type="button" label="Emails" badge="2" />
        <Button type="button" label="Messages" icon="di di-users" badge="2" badgeSeverity="contrast" variant="outlined"  />
    </div>
</template>

<script setup>
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Buttons have built-in badge support with <i>badge</i> and <i>badgeSeverity</i> properties.</p>
  </DocSectionText>
  <div class="card flex justify-center flex-wrap gap-4">
    <Button type="button" label="Emails" badge="2" />
    <Button type="button" label="Messages" icon="di di-users" badge="2" badge-severity="contrast" variant="outlined" />
  </div>
  <DocSectionCode :code="code" />
</template>
