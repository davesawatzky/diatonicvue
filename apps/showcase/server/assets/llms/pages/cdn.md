# Install DiatonicVue with CDN

Setting up DiatonicVue in a project using CDN.

## CreateApp

Create an app container element and setup the application using createApp .

```vue
<body>
    <script src="https://unpkg.com/vue@3/dist/vue.global.js"><\/script>

    <div id="app">
    </div>

    <script>
        const { createApp, ref } = Vue;

        const app = createApp({
            setup() {

            }
        });

        app.mount('#app');
    <\/script>
</body>
```

## Example

A complete example using a DiatonicVue DatePicker and the self-hosted Aura preset.

```vue
<!DOCTYPE html>
<html lang="en">
    <head>
        <title>DiatonicVue + CDN</title>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width" />
    </head>
    <body>
        <script src="https://unpkg.com/vue@3/dist/vue.global.js"><\/script>
        <script src="https://unpkg.com/diatonicvue/umd/diatonicvue.min.js"><\/script>
        <script src="./themes/aura.js"><\/script>

        <div id="app">
            <p-datepicker v-model="date"></p-datepicker>
            <br /><br />
            {{ date }}
        </div>

        <script>
            const { createApp, ref } = Vue;

            const app = createApp({
                setup() {
                const date = ref();

                return {
                    date
                };
                },
            });

            app.use(DiatonicVue.Config, {
                theme: {
                    preset: DiatonicUIX.Themes.Aura
                }
            });

            app.component('p-datepicker', DiatonicVue.DatePicker);

            app.mount('#app');
        <\/script>
    </body>
</html>
```

## Plugin

DiatonicVue plugin is required to be installed as an application plugin to set up the default configuration .

```vue
app.use(DiatonicVue.Config);
```

## Script

You can use DiatonicVue and Vue.js from a CDN with a script tag. This approach does not involve any build step, and is suitable for enhancing static HTML. This guide uses unpkg however other providers such as jsdeliver and cdnjs can also be used. For styled mode, serve a DiatonicUIX preset alongside your HTML as shown below.

```vue
https://unpkg.com/vue@3/dist/vue.global.js
https://unpkg.com/diatonicvue/umd/diatonicvue.min.js
```

## Theming

Download and extract the DiatonicUIX release tarball . Copy package/themes/umd/aura.js (or lara.js , nora.js , or material.js ) to a themes/ folder next to your HTML and load the script after DiatonicVue.

```vue
<script src="./themes/aura.js"><\/script>
```

