/**
 *
 * [Live Demo](https://primevue.org/)
 *
 * @module baseiconstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum BaseIconClasses {
  root = 'p-icon',
}

export interface BaseIconStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * icons-js-to-ts (batch 1): runtime merged from BaseIconStyle.js.
 * AD-7: zero runtime delta — the css string and the extend call are
 * verbatim; the default export is const-ified (the forms batch-1
 * style-merge shape). The regenerated d.ts gains the default-export
 * declaration the runtime always had but the types-only module never
 * carried: probe-verified, today's default import resolves to a
 * synthetic namespace and only typechecks because the usebase style
 * option is untyped — after the merge it is honestly BaseStyle.
 * ------------------------------------------------------------------ */
const css = `
.p-icon {
    display: inline-block;
    vertical-align: baseline;
    flex-shrink: 0;
}

.p-icon-spin {
    -webkit-animation: p-icon-spin 2s infinite linear;
    animation: p-icon-spin 2s infinite linear;
}

@-webkit-keyframes p-icon-spin {
    0% {
        -webkit-transform: rotate(0deg);
        transform: rotate(0deg);
    }
    100% {
        -webkit-transform: rotate(359deg);
        transform: rotate(359deg);
    }
}

@keyframes p-icon-spin {
    0% {
        -webkit-transform: rotate(0deg);
        transform: rotate(0deg);
    }
    100% {
        -webkit-transform: rotate(359deg);
        transform: rotate(359deg);
    }
}
`

const baseIconStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'baseicon',
  css,
})

export default baseIconStyle
