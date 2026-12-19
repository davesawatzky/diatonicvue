<script setup lang="ts">
import { useConfirm } from 'diatonicvue/useconfirm'
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'

const confirm = useConfirm()
const toast = useToast()

const code = ref({
  basic: `
<ConfirmDialog group="positioned"></ConfirmDialog>
<div class="flex flex-wrap justify-center gap-2 mb-4">
    <Button @click="confirmPosition('left')" icon="di di-arrow-right" label="Left" severity="secondary" style="min-width: 10rem"></Button>
    <Button @click="confirmPosition('right')" icon="di di-arrow-left" label="Right" severity="secondary" style="min-width: 10rem"></Button>
</div>
<div class="flex flex-wrap justify-center gap-2 mb-4">
    <Button @click="confirmPosition('topleft')" icon="di di-arrow-down-right" label="TopLeft" severity="secondary" style="min-width: 10rem"></Button>
    <Button @click="confirmPosition('top')" icon="di di-arrow-down" label="Top" severity="secondary" style="min-width: 10rem"></Button>
    <Button @click="confirmPosition('topright')" icon="di di-arrow-down-left" label="TopRight" severity="secondary" style="min-width: 10rem"></Button>
</div>
<div class="flex flex-wrap justify-center gap-2">
    <Button @click="confirmPosition('bottomleft')" icon="di di-arrow-up-right" label="BottomLeft" severity="secondary" style="min-width: 10rem"></Button>
    <Button @click="confirmPosition('bottom')" icon="di di-arrow-up" label="Bottom" severity="secondary" style="min-width: 10rem"></Button>
    <Button @click="confirmPosition('bottomright')" icon="di di-arrow-up-left" label="BottomRight" severity="secondary" style="min-width: 10rem"></Button>
</div>
`,
  options: `
<template>
    <Toast />
    <ConfirmDialog group="positioned"></ConfirmDialog>
    <div class="card">
        <div class="flex flex-wrap justify-center gap-2 mb-4">
            <Button @click="confirmPosition('left')" icon="di di-arrow-right" label="Left" severity="secondary" style="min-width: 10rem"></Button>
            <Button @click="confirmPosition('right')" icon="di di-arrow-left" label="Right" severity="secondary" style="min-width: 10rem"></Button>
        </div>
        <div class="flex flex-wrap justify-center gap-2 mb-4">
            <Button @click="confirmPosition('topleft')" icon="di di-arrow-down-right" label="TopLeft" severity="secondary" style="min-width: 10rem"></Button>
            <Button @click="confirmPosition('top')" icon="di di-arrow-down" label="Top" severity="secondary" style="min-width: 10rem"></Button>
            <Button @click="confirmPosition('topright')" icon="di di-arrow-down-left" label="TopRight" severity="secondary" style="min-width: 10rem"></Button>
        </div>
        <div class="flex flex-wrap justify-center gap-2">
            <Button @click="confirmPosition('bottomleft')" icon="di di-arrow-up-right" label="BottomLeft" severity="secondary" style="min-width: 10rem"></Button>
            <Button @click="confirmPosition('bottom')" icon="di di-arrow-up" label="Bottom" severity="secondary" style="min-width: 10rem"></Button>
            <Button @click="confirmPosition('bottomright')" icon="di di-arrow-up-left" label="BottomRight" severity="secondary" style="min-width: 10rem"></Button>
        </div>
    </div>
</template>

<script>
export default {
    methods: {
        confirmPosition(position) {
            this.$confirm.require({
                group: 'positioned',
                message: 'Are you sure you want to proceed?',
                header: 'Confirmation',
                icon: 'di di-info-circle',
                position: position,
                rejectClass: 'p-button-secondary p-button-text',
                rejectProps: {
                    label: 'Cancel',
                    severity: 'secondary',
                    text: true
                },
                acceptProps: {
                    label: 'Save',
                    text: true
                },
                accept: () => {
                    this.$toast.add({ severity: 'info', summary: 'Confirmed', detail: 'Request submitted', life: 3000 });
                },
                reject: () => {
                    this.$toast.add({ severity: 'error', summary: 'Rejected', detail: 'Process incomplete', life: 3000 });
                }
            });
        },
    }
};
<\/script>
`,
  composition: `
<template>
    <Toast />
    <ConfirmDialog group="positioned"></ConfirmDialog>
    <div class="card">
        <div class="flex flex-wrap justify-center gap-2 mb-4">
            <Button @click="confirmPosition('left')" icon="di di-arrow-right" label="Left" severity="secondary" style="min-width: 10rem"></Button>
            <Button @click="confirmPosition('right')" icon="di di-arrow-left" label="Right" severity="secondary" style="min-width: 10rem"></Button>
        </div>
        <div class="flex flex-wrap justify-center gap-2 mb-4">
            <Button @click="confirmPosition('topleft')" icon="di di-arrow-down-right" label="TopLeft" severity="secondary" style="min-width: 10rem"></Button>
            <Button @click="confirmPosition('top')" icon="di di-arrow-down" label="Top" severity="secondary" style="min-width: 10rem"></Button>
            <Button @click="confirmPosition('topright')" icon="di di-arrow-down-left" label="TopRight" severity="secondary" style="min-width: 10rem"></Button>
        </div>
        <div class="flex flex-wrap justify-center gap-2">
            <Button @click="confirmPosition('bottomleft')" icon="di di-arrow-up-right" label="BottomLeft" severity="secondary" style="min-width: 10rem"></Button>
            <Button @click="confirmPosition('bottom')" icon="di di-arrow-up" label="Bottom" severity="secondary" style="min-width: 10rem"></Button>
            <Button @click="confirmPosition('bottomright')" icon="di di-arrow-up-left" label="BottomRight" severity="secondary" style="min-width: 10rem"></Button>
        </div>
    </div>
</template>

<script setup>
import { useConfirm } from "diatonicvue/useconfirm";
import { useToast } from "diatonicvue/usetoast";

const confirm = useConfirm();
const toast = useToast();

const confirmPosition = (position) => {
    confirm.require({
        group: 'positioned',
        message: 'Are you sure you want to proceed?',
        header: 'Confirmation',
        icon: 'di di-info-circle',
        position: position,
        rejectProps: {
            label: 'Cancel',
            severity: 'secondary',
            text: true
        },
        acceptProps: {
            label: 'Save',
            text: true
        },
        accept: () => {
            toast.add({ severity: 'info', summary: 'Confirmed', detail: 'Request submitted', life: 3000 });
        },
        reject: () => {
            toast.add({ severity: 'error', summary: 'Rejected', detail: 'Process incomplete', life: 3000 });
        }
    });
};
<\/script>
`,
})

function confirmPosition(position: 'center' | 'top' | 'bottom' | 'left' | 'right' | 'topleft' | 'topright' | 'bottomleft' | 'bottomright') {
  confirm.require({
    group: 'positioned',
    message: 'Are you sure you want to proceed?',
    header: 'Confirmation',
    icon: 'di di-info-circle',
    position,
    rejectProps: {
      label: 'Cancel',
      severity: 'secondary',
      text: true,
    },
    acceptProps: {
      label: 'Save',
      text: true,
    },
    accept: () => {
      toast.add({
        severity: 'info',
        summary: 'Confirmed',
        detail: 'Request submitted',
        life: 3000,
      })
    },
    reject: () => {
      toast.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'Process incomplete',
        life: 3000,
      })
    },
  })
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The <i>position</i> property of the confirm options specifies the location of the Dialog.</p>
  </DocSectionText>
  <ConfirmDialog group="positioned" />
  <div class="card">
    <div class="flex flex-wrap justify-center gap-2 mb-4">
      <Button icon="di di-arrow-right" label="Left" severity="secondary" style="min-width: 10rem" @click="confirmPosition('left')" />
      <Button icon="di di-arrow-left" label="Right" severity="secondary" style="min-width: 10rem" @click="confirmPosition('right')" />
    </div>
    <div class="flex flex-wrap justify-center gap-2 mb-4">
      <Button icon="di di-arrow-down-right" label="TopLeft" severity="secondary" style="min-width: 10rem" @click="confirmPosition('topleft')" />
      <Button icon="di di-arrow-down" label="Top" severity="secondary" style="min-width: 10rem" @click="confirmPosition('top')" />
      <Button icon="di di-arrow-down-left" label="TopRight" severity="secondary" style="min-width: 10rem" @click="confirmPosition('topright')" />
    </div>
    <div class="flex flex-wrap justify-center gap-2">
      <Button icon="di di-arrow-up-right" label="BottomLeft" severity="secondary" style="min-width: 10rem" @click="confirmPosition('bottomleft')" />
      <Button icon="di di-arrow-up" label="Bottom" severity="secondary" style="min-width: 10rem" @click="confirmPosition('bottom')" />
      <Button icon="di di-arrow-up-left" label="BottomRight" severity="secondary" style="min-width: 10rem" @click="confirmPosition('bottomright')" />
    </div>
  </div>
  <DocSectionCode :code="code" />
</template>
