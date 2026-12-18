<script setup lang="ts">
import { useConfirm } from 'diatonicvue/useconfirm'
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'
import Button from '@/volt/Button.vue'

const confirm = useConfirm()
const toast = useToast()

function confirmSave() {
  confirm.require({
    message: 'Are you sure you want to proceed?',
    header: 'Confirmation',
    rejectProps: {
      label: 'Cancel',
      severity: 'secondary',
      outlined: true,
    },
    acceptProps: {
      label: 'Confirm',
    },
    accept: () => {
      toast.add({
        severity: 'info',
        summary: 'Confirmed',
        detail: 'You have accepted',
        life: 3000,
      })
    },
    reject: () => {
      toast.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'You have rejected',
        life: 3000,
      })
    },
  })
}

const code = ref(`
<template>
    <div class="card flex justify-center">
        <Button @click="confirmSave()" label="Save" />
    </div>
</template>

<script setup lang="ts">
import Button from '@/volt/Button.vue';
import { useConfirm } from 'diatonicvue/useconfirm';
import { useToast } from 'diatonicvue/usetoast';

const confirm = useConfirm();
const toast = useToast();

const confirmSave = () => {
    confirm.require({
        message: 'Are you sure you want to proceed?',
        header: 'Confirmation',
        rejectProps: {
            label: 'Cancel',
            severity: 'secondary',
            outlined: true
        },
        acceptProps: {
            label: 'Confirm'
        },
        accept: () => {
            toast.add({ severity: 'info', summary: 'Confirmed', detail: 'You have accepted', life: 3000 });
        },
        reject: () => {
            toast.add({ severity: 'error', summary: 'Rejected', detail: 'You have rejected', life: 3000 });
        }
    });
};
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>ConfirmDialog is displayed by calling the <i>require</i> method of the <i>$confirm</i> instance by passing the options to customize the Dialog.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Button label="Save" @click="confirmSave()" />
  </div>
  <DocSectionCode :code="code" />
</template>
