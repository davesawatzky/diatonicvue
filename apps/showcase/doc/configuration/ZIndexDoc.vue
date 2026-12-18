<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
import {createApp} from "vue";
import DiatonicVue from "diatonicvue/config";
const app = createApp(App);

app.use(DiatonicVue, {
    zIndex: {
        modal: 1100,        //dialog, drawer
        overlay: 1000,      //select, popover
        menu: 1000,         //overlay menus
        tooltip: 1100       //tooltip
    }
});
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      ZIndexes are managed automatically to make sure layering of overlay components work seamlessly when combining multiple components. Still there may be cases where you'd like to configure the configure default values such as a custom layout
      where header section is fixed. In a case like this, dropdown needs to be displayed below the application header but a modal dialog should be displayed above. DiatonicVue configuration offers the <i>zIndex</i> property to customize the
      default values for components categories. Default values are described below and can be customized when setting up DiatonicVue.
    </p>
  </DocSectionText>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
