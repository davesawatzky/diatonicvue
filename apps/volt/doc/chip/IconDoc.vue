<script setup lang="ts">
import { ref } from 'vue'
import Chip from '@/volt/Chip.vue'

const code = ref(`
<template>
    <div class="card flex flex-wrap gap-2">
        <Chip label="Apple" icon="di di-apple" />
        <Chip label="Facebook" icon="di di-facebook" />
        <Chip label="Google" icon="di di-google" />
        <Chip label="Microsoft" icon="di di-microsoft" removable />
        <Chip label="GitHub" icon="di di-github" removable>
            <template #removeicon="{ removeCallback, keydownCallback }">
                <i class="di di-minus-circle" @click="removeCallback" @keydown="keydownCallback" />
            </template>
        </Chip>
    </div>
</template>

<script setup lang="ts">
import Chip from '@/volt/Chip.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>A font icon next to the label can be displayed with the <i>icon</i> property.</p>
  </DocSectionText>
  <div class="card flex flex-wrap gap-2">
    <Chip label="Apple" icon="di di-apple" />
    <Chip label="Facebook" icon="di di-facebook" />
    <Chip label="Google" icon="di di-google" />
    <Chip label="Microsoft" icon="di di-microsoft" removable />
    <Chip label="GitHub" icon="di di-github" removable>
      <template #removeicon="{ removeCallback, keydownCallback }">
        <i class="di di-minus-circle" @click="removeCallback" @keydown="keydownCallback" />
      </template>
    </Chip>
  </div>
  <DocSectionCode :code="code" />
</template>
