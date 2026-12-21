# DiatonicVue Themes

The workspace theme package re-exports presets and utilities from [DiatonicUIX](https://github.com/davesawatzky/diatonicuix).
For application code, install the versioned release tarball and import from `diatonicuix/themes`:

```sh
pnpm add https://github.com/davesawatzky/diatonicuix/releases/download/v1.0.1/diatonicuix-1.0.1.tgz
```

```ts
import { definePreset } from 'diatonicuix/themes'
import Aura from 'diatonicuix/themes/aura'
```

Switch existing preset and token helper imports to the corresponding `diatonicuix/themes` subpaths.
The Aura, Lara, Material, and Nora presets and their token names are unchanged.
If you use `cssLayer: true`, DiatonicUIX names the default layer `diatonicui` instead of `primeui`.
Set `cssLayer: { name: 'primeui' }` to keep an existing layer order that refers to `primeui`.
