# DiatonicVue

DiatonicVue is an open source UI component library for Vue.js, featuring a rich set of 80+ components, a theme designer, and multiple built-in theme presets. It is released under the MIT license.

This is a fork of PrimeVue 4.5.5 from PrimeTek. [Original repository](https://github.com/primefaces/primevue).  This ui library is a complete refactor of the original library with fully updated dependencies, Vue 3 composition api throughout, Nuxt 4 for the showcase app with improved and updated documentation, and a fully typed codebase completely written in typescript.  This UI library requires Node 22.18.0 or higher.  All original features have been preserved and enhanced with many bugs, issues, and limitations fixed.  All existing components pass their respective tests and work as expected.

## Installation

```sh
npm install diatonicvue
```

## Documentation

Browse the component demos and the theme designer by running the [showcase](https://github.com/davesawatzky/diatonicvue/tree/master/apps/showcase) locally:

```sh
pnpm install
pnpm run dev
```

- [Changelog](./CHANGELOG.md)
- [Security policy](./SECURITY.md)

## Releases

The GitHub release workflow uses the latest stable DiatonicUIX release tarball
when building after a push to `master`. It updates the catalog and lockfile only
in the workflow checkout; the selected URL is recorded in the release notes and
packaged dependencies. Local development continues to use the committed lockfile.

## Repository layout

| Path | Package |
| ---- | ------- |
| `packages/diatonicvue` | `diatonicvue` — the component library |
| `packages/core` | `@diatonicvue/core` — base component runtime |
| `packages/themes` | `@diatonicvue/themes` — theme presets |
| `packages/icons` | `@diatonicvue/icons` — icon components |
| `packages/forms` | `@diatonicvue/forms` — form components |
| `packages/nuxt-module` | `@diatonicvue/nuxt-module` — Nuxt module |
| `apps/showcase` | documentation and demo site |
| `apps/volt` | Volt — unstyled UI library built with Tailwind CSS |

## Contributing

Issues and pull requests are welcome at [github.com/davesawatzky/diatonicvue](https://github.com/davesawatzky/diatonicvue).

## License

DiatonicVue is released under the MIT license. See [LICENSE.md](./LICENSE.md) for details.
