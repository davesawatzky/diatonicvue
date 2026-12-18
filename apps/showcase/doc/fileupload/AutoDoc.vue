<script setup lang="ts">
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'

const toast = useToast()

const code = ref({
  basic: `
<FileUpload mode="basic" name="demo[]" url="/api/upload" accept="image/*" :maxFileSize="1000000" @upload="onUpload" :auto="true" chooseLabel="Browse" />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <Toast />
        <FileUpload mode="basic" name="demo[]" url="/api/upload" accept="image/*" :maxFileSize="1000000" @upload="onUpload" :auto="true" chooseLabel="Browse" />
    </div>
</template>

<script>
export default {
    methods: {
        onUpload() {
            this.$toast.add({ severity: 'info', summary: 'Success', detail: 'File Uploaded', life: 3000 });
        }
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <Toast />
        <FileUpload mode="basic" name="demo[]" url="/api/upload" accept="image/*" :maxFileSize="1000000" @upload="onUpload" :auto="true" chooseLabel="Browse" />
    </div>
</template>

<script setup>
import { useToast } from "diatonicvue/usetoast";
const toast = useToast();

const onUpload = () => {
    toast.add({ severity: 'info', summary: 'Success', detail: 'File Uploaded', life: 3000 });
};
<\/script>
`,
})

function onUpload() {
  toast.add({
    severity: 'info',
    summary: 'Success',
    detail: 'File Uploaded',
    life: 3000,
  })
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>When <i>auto</i> property is enabled, a file gets uploaded instantly after selection.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <FileUpload mode="basic" name="demo[]" url="/api/upload" accept="image/*" :max-file-size="1000000" :auto="true" choose-label="Browse" @upload="onUpload" />
  </div>
  <DocSectionCode :code="code" />
</template>
