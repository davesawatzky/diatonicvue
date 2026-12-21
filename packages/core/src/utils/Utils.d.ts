export * from 'diatonicuix/utils'
export declare class ConnectedOverlayScrollHandler {
  constructor(element: Element | null | undefined, listener?: (event: Event) => void)
  bindScrollListener(): void
  unbindScrollListener(): void
  destroy(): void
}
export declare class HelperSet {
  constructor(options: {
    init?: any
    type?: string
  })
  add(instance: any): void
  update(): void
  delete(instance: any): void
  clear(): void
  get(parentInstance?: any, slots?: any): any[] | null | undefined
}
export declare function getVNodeProp(vnode: any, prop: string): any
/**
 * @deprecated since v4.3.0. Use `uuid` from diatonicuix/utils instead.
 * @param {string} prefix
 * @return {string}
 */
export declare function UniqueComponentId(prefix?: string): string
