import type { PassThroughOptions } from '@diatonicvue/core/config'

export type { PassThroughMergePropsType, PassThroughOptions } from '@diatonicvue/core/config'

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
