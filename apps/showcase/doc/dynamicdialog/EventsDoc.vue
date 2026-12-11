<script>
export default {
  data() {
    return {
      code1: {
        basic: `
import ProductListDemo from './ProductListDemo';
import { useDialog } from 'primevue/usedialog';

const dialog = useDialog();

const showProducts = () => {
    dialog.open(ProductListDemo, {
        emits: {
            onCancel: (e) => {
                console.log(e);  // {user: 'primetime'}
            },
            onSave: (e) => {
                console.log(e);  // {user: 'primetime'}
            }
        }
    });
}
`,
      },
      code2: {
        basic: `
<script setup>
/* ProductListDemo.vue */
const emit = defineEmits(['cancel', 'save'])

function buttonClick() {
    emit('cancel', {user: 'primetime'});
}

function saveButtonClick() {
    emit('save', {user: 'primetime'});
}
<\/script>
`,
      },
    }
  },
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The <i>emits</i> object defines callbacks to handle events emitted by the component within the Dialog.</p>

    <DocSectionCode :code="code1" import-code hide-toggle-code hide-stack-blitz />
    <DocSectionCode :code="code2" import-code hide-toggle-code hide-stack-blitz />
  </DocSectionText>
</template>
