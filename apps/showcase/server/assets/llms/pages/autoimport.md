# Auto Import

On-demand DiatonicVue components with auto imports and tree-shaking.

## Overview

DiatonicVue components need to be imported and configured individually. In the next section, we'll cleanup the code using auto imports.

```vue
import { createApp } from "vue";
import DiatonicVue from "diatonicvue/config";
import InputText from 'diatonicvue/inputtext';
import Button from 'diatonicvue/button';
import App from './App.vue'
const app = createApp(App);

app.use(DiatonicVue);
app.component('InputText', InputText);
app.component('Button', Button);
```

## Unplugin

The unplugin-vue-components library can automatically import and register DiatonicVue components with the help of @diatonicvue/auto-import-resolver . Begin with installing the packages as dev dependencies. Next step would be adding the DiatonicVueResolver at vite.config using the Components plugin. That's it, now the initialization code can be refactored as the following. For configuration like namespacing, visit the official documentation .

