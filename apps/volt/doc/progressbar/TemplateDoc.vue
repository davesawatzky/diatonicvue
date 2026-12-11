<script setup lang="ts">
import { ref } from 'vue'
import ProgressBar from '@/volt/ProgressBar.vue'

const progress = ref(40)

const code = ref(`
<template>
    <div class="card">
        <ProgressBar :value="progress"> {{ progress }}/100 </ProgressBar>
    </div>
</template>

<script setup lang="ts">
import ProgressBar from '@/volt/ProgressBar.vue';

const progress = ref(40);
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Custom content inside the ProgressBar is defined with the <i>default</i> slot.</p>
  </DocSectionText>
  <div class="card">
    <ProgressBar :value="progress">
      {{ progress }}/100
    </ProgressBar>
  </div>
  <DocSectionCode :code="code" />
</template>
