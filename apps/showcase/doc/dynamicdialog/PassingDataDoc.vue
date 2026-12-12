<script setup lang="ts">
import { ref } from 'vue'

const code1 = ref({
  basic: `
const dialog = useDialog();

const showProducts = () => {
    dialog.open(ProductListDemo, {
        data: {
            user: 'primetime'
        }
    });
}
`,
})
const code2 = ref({
  basic: `
import { inject, onMounted } from "vue";

const dialogRef = inject('dialogRef');

onMounted(() => {
    const params = dialogRef.value.data; // {user: 'primetime'}
})
`,
})
const code3 = ref({
  basic: `
const dialog = useDialog();

const showProducts = () => {
    dialog.open(ProductListDemo, {
        onClose: (opt) => {
            const callbackParams = opt.data; // {selectedId: 12}
        }
    });
}
`,
})
const code4 = ref({
  basic: `
import { inject } from "vue";

const dialogRef = inject('dialogRef');

const closeDialog = () => {
    dialogRef.value.close({
        selectedId: 12
    });
}
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Use the <i>data</i> property to pass parameters when opening a Dialog, the internal component can later access this data using <i>dialogRef</i>.</p>

    <DocSectionCode :code="code1" hide-toggle-code import-code hide-stack-blitz />
    <DocSectionCode :code="code2" hide-toggle-code import-code hide-stack-blitz />

    <p>Similarly when hiding a Dialog, any parameter passed to the <i>close</i> function is received from the <i>onClose</i> callback.</p>
    <DocSectionCode :code="code3" hide-toggle-code import-code hide-stack-blitz />
    <DocSectionCode :code="code4" hide-toggle-code import-code hide-stack-blitz />
  </DocSectionText>
</template>
