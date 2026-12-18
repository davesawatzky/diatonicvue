# @diatonicvue/diatonicicons

Diatonic Icons — the icon font library of DiatonicVue.

## Provenance

Vendored from [PrimeIcons](https://github.com/primefaces/primeicons) v7.0.0
(MIT License, Copyright (c) 2018-2021 PrimeTek — see [LICENSE.md](./LICENSE.md)),
renamed for the DiatonicVue rebrand:

- font family `primeicons` → `diatonicicons`
- class prefix `pi` / `pi-*` → `di` / `di-*`
- font files `primeicons.*` → `diatonicicons.*`

The glyph set and code points are unchanged.

## Usage

Import the stylesheet once in the application entry (e.g. the `css` array of
`nuxt.config`):

```js
css: ['@diatonicvue/diatonicicons/diatonicicons.css']
```

Then use the icons with the `di di-{icon}` syntax:

```html
<i class="di di-check"></i>
<i class="di di-spin di-spinner"></i>
```

Icon names are listed on the DiatonicVue icons documentation page. The
`DiatonicIcons` constant export of `@diatonicvue/core/api` maps icon names to
their class strings (e.g. `DiatonicIcons.PLUS` → `di di-plus`).
