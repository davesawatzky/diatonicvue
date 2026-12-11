<script setup lang="ts">
import { ref } from 'vue'
import DatePicker from '@/volt/DatePicker.vue'

const date = ref(null)

const code = ref(`
<template>
    <div class="card flex justify-center">
        <DatePicker v-model="date" view="year" dateFormat="yy" />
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
    <p>Specifying <i>view</i> as <i>year</i> in addition to a suitable <i>dateFormat</i> enables the year picker.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <DatePicker v-model="date" view="year" date-format="yy" />
  </div>
  <DocSectionCode :code="code" />
</template>
