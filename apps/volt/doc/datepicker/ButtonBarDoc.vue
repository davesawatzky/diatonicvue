<script setup lang="ts">
import { ref } from 'vue'
import DatePicker from '@/volt/DatePicker.vue'

const date = ref(null)

const code = ref(`
<template>
    <div class="card flex justify-center">
        <DatePicker v-model="date" showButtonBar />
    </div>
</template>

<script setup lang="ts">
import DatePicker from '@/volt/DatePicker.vue';
import { ref } from 'vue';

const date = ref(null);
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>When <i>showButtonBar</i> is present, today and clear buttons are displayed at the footer.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <DatePicker v-model="date" show-button-bar />
  </div>
  <DocSectionCode :code="code" />
</template>
