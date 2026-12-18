# Dynamic Imports

Dynamic imports enable the loading of multiple items as needed, streamlining the import process.

## Overview

With @diatonicvue/icons for icons and diatonicvue for components (except Editor and Chart), multiple items can be imported together.

```vue
import { Button, InputText } from 'diatonicvue';
import { SearchIcon, BellIcon } from '@diatonicvue/icons';

<script setup>
import * as DiatonicVue from 'diatonicvue';

const items = [
    { as: 'Button', class: 'my-button-class' },
    { as: 'InputText', class: 'my-inputtext-class' }
};
</script>

<template>
    <component v-for="item of items" :is="DiatonicVue[item.as]" :class="item.class" />
</template>
```

