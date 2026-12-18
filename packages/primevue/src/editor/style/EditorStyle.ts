/**
 *
 * Editor groups a collection of contents in tabs.
 *
 * [Live Demo](https://www.primevue.org/editor/)
 *
 * @module editorstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/editor'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum EditorClasses {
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

export interface EditorStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from EditorStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module). The local `ClassParams` interface
 * gives the class-map callbacks a permissive view of the style-pipeline
 * params bag (house pattern: `Record<string, unknown>`); it is not
 * referenced by the public surface and does not emit.
 * ------------------------------------------------------------------ */

interface ClassParams {
  instance: {
    $invalid: unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance }) => [
    'p-editor',
    {
      'p-invalid': instance.$invalid,
    },
  ],
  toolbar: 'p-editor-toolbar',
  content: 'p-editor-content',
}

const editorStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'editor',
  style,
  classes,
})

export default editorStyle
