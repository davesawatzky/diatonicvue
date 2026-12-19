<script setup lang="ts">
import { useConfirm } from 'diatonicvue/useconfirm'
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'

const confirm = useConfirm()
const toast = useToast()

const code = ref({
  basic: `
<ConfirmPopup group="templating">
    <template #message="slotProps">
        <div class="flex flex-col items-center w-full gap-4 border-b border-surface-200 dark:border-surface-700 p-4 mb-4 pb-0">
            <i :class="slotProps.message.icon" class="text-6xl! text-primary-500"></i>
            <p>{{ slotProps.message.message }}</p>
        </div>
    </template>
</ConfirmPopup>
<Button @click="showTemplate($event)" label="Save"></Button>
`,
  options: `
<template>
    <Toast />
    <ConfirmPopup group="templating">
        <template #message="slotProps">
            <div class="flex flex-col items-center w-full gap-4 border-b border-surface-200 dark:border-surface-700 p-4 mb-4 pb-0">
                <i :class="slotProps.message.icon" class="text-6xl! text-primary-500"></i>
                <p>{{ slotProps.message.message }}</p>
            </div>
        </template>
    </ConfirmPopup>
    <div class="card flex justify-center">
        <Button @click="showTemplate($event)" label="Save"></Button>
    </div>
</template>

<script>
export default {
    methods: {
        showTemplate(event) {
            this.$confirm.require({
                target: event.currentTarget as HTMLElement,
                group: 'templating',
                message: 'Please confirm to proceed moving forward.',
                icon: 'di di-exclamation-circle',
                rejectProps: {
                    icon: 'di di-times',
                    label: 'Cancel',
                    outlined: true
                },
                acceptProps: {
                    icon: 'di di-check',
                    label: 'Confirm'
                },
                accept: () => {
                    this.$toast.add({ severity: 'info', summary: 'Confirmed', detail: 'You have accepted', life: 3000 });
                },
                reject: () => {
                    this.$toast.add({ severity: 'error', summary: 'Rejected', detail: 'You have rejected', life: 3000 });
                }
            });
        }
    }
};
<\/script>
`,
  composition: `
<template>
    <Toast />
    <ConfirmPopup group="templating">
        <template #message="slotProps">
            <div class="flex flex-col items-center w-full gap-4 border-b border-surface-200 dark:border-surface-700 p-4 mb-4 pb-0">
                <i :class="slotProps.message.icon" class="text-6xl! text-primary-500"></i>
                <p>{{ slotProps.message.message }}</p>
            </div>
        </template>
    </ConfirmPopup>
    <div class="card flex justify-center">
        <Button @click="showTemplate($event)" label="Save"></Button>
    </div>
</template>

<script setup>
import { useConfirm } from "diatonicvue/useconfirm";
import { useToast } from "diatonicvue/usetoast";

const confirm = useConfirm();
const toast = useToast();

const showTemplate = (event) => {
    confirm.require({
        target: event.currentTarget as HTMLElement,
        group: 'templating',
        message: 'Please confirm to proceed moving forward.',
        icon: 'di di-exclamation-circle',
        rejectProps: {
            icon: 'di di-times',
            label: 'Cancel',
            outlined: true
        },
        acceptProps: {
            icon: 'di di-check',
            label: 'Confirm'
        },
        accept: () => {
            toast.add({severity:'info', summary:'Confirmed', detail:'You have accepted', life: 3000});
        },
        reject: () => {
            toast.add({severity:'error', summary:'Rejected', detail:'You have rejected', life: 3000});
        }
    });
}
<\/script>
`,
})

function showTemplate(event: MouseEvent) {
  confirm.require({
    target: event.currentTarget as HTMLElement,
    group: 'templating',
    message: 'Please confirm to proceed moving forward.',
    icon: 'di di-exclamation-circle',
    rejectProps: {
      icon: 'di di-times',
      label: 'Cancel',
      outlined: true,
    },
    acceptProps: {
      icon: 'di di-check',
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
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Templating allows customizing the message content.</p>
  </DocSectionText>
  <ConfirmPopup group="templating">
    <template #message="slotProps">
      <div class="flex flex-col items-center w-full gap-4 border-b border-surface-200 dark:border-surface-700 p-4 mb-4 pb-0">
        <i :class="slotProps.message.icon" class="text-6xl! text-primary-500" />
        <p>{{ slotProps.message.message }}</p>
      </div>
    </template>
  </ConfirmPopup>
  <div class="card flex justify-center">
    <Button label="Save" @click="showTemplate($event)" />
  </div>
  <DocSectionCode :code="code" />
</template>
