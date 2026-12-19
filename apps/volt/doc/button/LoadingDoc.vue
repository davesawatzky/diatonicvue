<script setup lang="ts">
import { ref } from 'vue'
import Button from '@/volt/Button.vue'

const loading = ref(false)

function load() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 2000)
}

const code = ref(`
<template>
    <div class="card flex justify-center">
        <Button type="button" label="Search" icon="di di-check" :loading="loading" @click="load" />
    </div>
</template>

<script setup lang="ts">
import Button from '@/volt/Button.vue';
import { ref } from 'vue';

const loading = ref(false);

const load = () => {
    loading.value = true;
    setTimeout(() => {
        loading.value = false;
    }, 2000);
};
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Busy state is controlled with the <i>loading</i> property.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Button type="button" label="Search" icon="di di-check" :loading="loading" @click="load" />
  </div>
  <DocSectionCode :code="code" />
</template>
