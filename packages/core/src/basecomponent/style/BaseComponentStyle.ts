/**
 *
 * [Live Demo](https://primevue.org/)
 *
 * @module basecomponentstyle
 *
 */
import type { BaseStyle, BaseStyleModule } from '@primevue/core/base/style'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum BaseComponentClasses {}

export interface BaseComponentStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (core E): the runtime merged in from
 * BaseComponentStyle.js.
 *
 * The statement below is a verbatim port (AD-7: zero runtime delta).
 * The runtime's default import of the `base` style module is renamed
 * `BaseStyleRuntime` because the types block above already imports the
 * `BaseStyle` *type* from the same module — the rename is compile-time
 * only (the imported binding and module are identical). This sets the
 * precedent for the phase-5 style merges with the same collision.
 * ------------------------------------------------------------------ */

const baseComponentStyle: BaseStyleModule = BaseStyleRuntime.extend({
  name: 'common',
})

export default baseComponentStyle
