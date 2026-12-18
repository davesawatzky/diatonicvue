/**
 * From diatonicvue/passthrough/index.d.ts
 */
export type PassThroughMergePropsType = ((...args: any) => object | undefined) | boolean | undefined

export interface PassThroughOptions {
  mergeSections?: boolean | undefined
  mergeProps?: PassThroughMergePropsType
}
