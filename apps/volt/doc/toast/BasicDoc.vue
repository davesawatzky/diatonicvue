<script setup lang="ts">
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'
import Button from '@/volt/Button.vue'

const toast = useToast()

function show() {
  toast.add({
    severity: 'info',
    summary: 'Info',
    detail: 'Message Content',
    life: 3000,
  })
}

const code = ref(`
<template>
    <Toast />
    <div class="card flex justify-center">
        <Button label="Show" @click="show()" />
    </div>
</template>

<script setup lang="ts">
import Toast from '@/volt/Toast.vue';
import Button from '@/volt/Button.vue';
import { useToast } from 'diatonicvue/usetoast';

const toast = useToast();

const show = () => {
    toast.add({ severity: 'info', summary: 'Info', detail: 'Message Content', life: 3000 });
};
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>A single message is represented by the Message interface that defines properties such as severity, summary and detail.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Button label="Show" @click="show()" />
  </div>
  <DocSectionCode :code="code" />
</template>
