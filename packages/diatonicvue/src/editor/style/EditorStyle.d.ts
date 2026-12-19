/**
 *
 * Editor groups a collection of contents in tabs.
 *
 *
 * @module editorstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum EditorClasses {
  /**
   * Class name of the root element
   */
  root = 'p-editor',
  /**
   * Class name of the toolbar element
   */
  toolbar = 'p-editor-toolbar',
  /**
   * Class name of the content element
   */
  content = 'p-editor-content',
}
export interface EditorStyle extends BaseStyle {
}
declare const editorStyle: BaseStyle
export default editorStyle
