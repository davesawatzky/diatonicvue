<script setup lang="ts">
import { ref } from 'vue'
import MultiSelect from '@/volt/MultiSelect.vue'

const code = ref(`
<template>
    <div class="card flex justify-center">
        <MultiSelect v-model="selectedCities" :options="cities" optionLabel="name" filter placeholder="Select Cities" :maxSelectedLabels="3" class="w-full md:w-80" />
    </div>
</template>

<script setup lang="ts">
import MultiSelect from '@/volt/MultiSelect.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Loading state can be used <i>loading</i> property.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <MultiSelect placeholder="Loading..." loading class="w-full md:w-80" />
  </div>
  <DocSectionCode :code="code" />
</template>
