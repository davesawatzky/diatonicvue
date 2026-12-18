# Icons

DiatonicIcons is the default icon library of DiatonicVue with over 250 open source icons, based on PrimeIcons. DiatonicIcons library is optional as DiatonicVue components can use any icon with templating.

## Basic

DiatonicIcons use the di di-&#123;icon&#125; syntax such as di di-check . A standalone icon can be displayed using an element such as i or span

```vue
<i class="di di-check"></i>
<i class="di di-times"></i>
<span class="di di-search"></span>
<span class="di di-user"></span>
```

## Color

Icon color is defined with the color property which is inherited from parent by default.

```vue
<i class="di di-check" style="color: slateblue"></i>
<i class="di di-times" style="color: green"></i>
<i class="di di-search" style="color: 'var(--p-primary-color)'"></i>
<i class="di di-user" style="color: #708090"></i>
```

## Constants

Constants API is available to reference icons easily when used programmatically.

```vue
<template>
    <div class="card flex justify-center">
        <Menu :model="items" />
    </div>
</template>

<script>
import { DiatonicIcons } from '@diatonicvue/core/api';

export default {
    data() {
        return {
            items: [
                {
                    label: 'File',
                    items: [
                        { label: 'New', icon: DiatonicIcons.PLUS },
                        { label: 'Open', icon: DiatonicIcons.DOWNLOAD }
                    ]
                }
            ]
        };
    }
};
<\/script>
```

## Download

DiatonicIcons is available at npm, run the following command to download it to your project.

```vue
npm install @diatonicvue/diatonicicons
```

## Figma

DiatonicIcons library is now available on Figma Community . By adding them as a library, you can easily use these icons in your designs.

## Import

CSS file of the icon library needs to be imported in styles.scss of your application.

## List

Here is the full list of DiatonicIcons. More icons will be added periodically and you may also request new icons at the issue tracker.

## Size

Size of an icon is controlled with the font-size property of the element.

```vue
<i class="di di-check" style="font-size: 1rem"></i>
<i class="di di-times" style="font-size: 1.5rem"></i>
<i class="di di-search" style="font-size: 2rem"></i>
<i class="di di-user" style="font-size: 2.5rem"></i>
```

## Spin

Special di-spin class applies infinite rotation to an icon.

```vue
<i class="di di-spin di-spinner" style="font-size: 2rem"></i>
<i class="di di-spin di-cog" style="font-size: 2rem"></i>
```

