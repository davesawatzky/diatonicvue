/**
 *
 * [Live Demo](https://primevue.org/)
 *
 * @module base
 *
 */
/* js-to-ts-parity (core E): runtime ported from Base.js (AD-7: zero runtime
 * delta — every annotation is compile-time only). The `base` dir is
 * deliberately absent from the generate:dts module list, so `@primevue/core/base`
 * keeps shipping without a type surface (AD-3: no public surface before, none
 * after). The Set + method signatures mirror the loaded-style-name registry of
 * Theme in @primeuix/styled (`_loadedStyleNames: Set<unknown>`), which this
 * module clones for the core style pipeline. */
export default {
  _loadedStyleNames: new Set<unknown>(),
  getLoadedStyleNames(): Set<unknown> {
    return this._loadedStyleNames
  },
  isStyleNameLoaded(name: unknown): boolean {
    return this._loadedStyleNames.has(name)
  },
  setLoadedStyleName(name: unknown): void {
    this._loadedStyleNames.add(name)
  },
  deleteLoadedStyleName(name: unknown): void {
    this._loadedStyleNames.delete(name)
  },
  clearLoadedStyleNames(): void {
    this._loadedStyleNames.clear()
  },
}
