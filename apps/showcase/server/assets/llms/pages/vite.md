# Install DiatonicVue with Vite

Setting up DiatonicVue in a Vite project.

## Download

DiatonicVue is available for download on npm registry .

```vue
# Using npm
npm install diatonicvue https://github.com/davesawatzky/diatonicuix/releases/download/v1.0.1/diatonicuix-1.0.1.tgz

# Using yarn
yarn add diatonicvue https://github.com/davesawatzky/diatonicuix/releases/download/v1.0.1/diatonicuix-1.0.1.tgz

# Using pnpm
pnpm add diatonicvue https://github.com/davesawatzky/diatonicuix/releases/download/v1.0.1/diatonicuix-1.0.1.tgz
```

## Examples

We've created various samples for the popular options in the Vue ecosystem. Visit the diatonicvue-examples repository for more samples including vite-quickstart and vite-ts-quickstart .

## Next Steps

Welcome to the Prime UI Ecosystem! Once you have DiatonicVue up and running, we recommend exploring the following resources to gain a deeper understanding of the library. Global configuration Auto imports with tree-shaking Customization of styles Pass through attributes

## Plugin

DiatonicVue plugin is required to be installed as an application plugin to set up the default configuration . The plugin is lightweight, and only utilized for configuration purposes.

```vue
import { createApp } from 'vue';
import DiatonicVue from 'diatonicvue/config';

const app = createApp(App);
app.use(DiatonicVue);
```

## Plugin

Configure DiatonicVue to use a theme like Aura.

```vue
import { createApp } from 'vue';
import DiatonicVue from 'diatonicvue/config';
import Aura from 'diatonicuix/themes/aura';

const app = createApp(App);
app.use(DiatonicVue, {
    theme: {
        preset: Aura
    }
});
```

## Verify

Verify your setup by adding a component such as Button . Each component can be imported and registered individually so that you only include what you use for bundle optimization. Import path is available in the documentation of the corresponding component.

```vue
import Button from "diatonicvue/button"

const app = createApp(App);
app.component('Button', Button);
```

<details>
<summary>Composition API Example</summary>

```vue
<template>
    <div class="card flex justify-center">
        <Button label="Verify" />
    </div>
</template>

<script setup>
<\/script>
```
</details>

## Video

Watch the short video tutorial from Çağatay Çivici to setup DiatonicVue in styled mode with Create-Vue .

