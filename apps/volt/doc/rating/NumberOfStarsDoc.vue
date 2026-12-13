<script setup lang="ts">
import { ref } from 'vue'
import Rating from '@/volt/Rating.vue'

const value = ref<number>()

const code = ref(`
<template>
    <div class="card flex justify-center">
        <Rating v-model="value" :stars="10" />
    </div>
</template>

<script setup lang="ts">
import Rating from '@/volt/Rating.vue';
import { ref } from 'vue';

const value = ref(null);
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Number of stars to display is defined with <i>stars</i> property.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Rating v-model="value" :stars="10" />
  </div>
  <DocSectionCode :code="code" />
</template>
