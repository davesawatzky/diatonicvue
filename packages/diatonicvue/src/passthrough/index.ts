export type PassThroughMergePropsType = ((...args: any) => object | undefined) | boolean | undefined

export interface PassThroughOptions {
  mergeSections?: boolean | undefined
  mergeProps?: PassThroughMergePropsType
}

/**
 * @todo: Add dynamic params support;
 *
 * Exp;
 * usePassThrough(pt1, pt2, pt3, pt*, { mergeSections: true });
 * usePassThrough(pt1, { mergeSections: true });
 */
export function usePassThrough(pt1: object = {}, pt2: object = {}, ptOptions?: PassThroughOptions): object {
  return {
    _usept: ptOptions,
    originalValue: pt1,
    value: {
      ...pt1,
      ...pt2,
    },
  }
}
