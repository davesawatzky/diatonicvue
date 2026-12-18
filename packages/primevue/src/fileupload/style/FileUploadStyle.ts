/**
 *
 * FileUpload is an advanced uploader with dragdrop support, multi file uploads, auto uploading, progress tracking and validations.
 *
 * [Live Demo](https://www.primevue.org/fileupload/)
 *
 * @module fileuploadstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/fileupload'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum FileUploadClasses {
  /**
   * Class name of the root element
   */
  root = 'p-fileupload',
  /**
   * Class name of the header element
   */
  header = 'p-fileupload-header',
  /**
   * Class name of the choose button element
   */
  pcChooseButton = 'p-fileupload-choose-button',
  /**
   * Class name of the upload button element
   */
  pcUploadButton = 'p-fileupload-upload-button',
  /**
   * Class name of the cancel button element
   */
  pcCancelButton = 'p-fileupload-cancel-button',
  /**
   * Class name of the content element
   */
  content = 'p-fileupload-content',
  /**
   * Class name of the file list element
   */
  fileList = 'p-fileupload-file-list',
  /**
   * Class name of the file element
   */
  file = 'p-fileupload-file',
  /**
   * Class name of the file thumbnail element
   */
  fileThumbnail = 'p-fileupload-file-thumbnail',
  /**
   * Class name of the file info element
   */
  fileInfo = 'p-fileupload-file-info',
  /**
   * Class name of the file name element
   */
  fileName = 'p-fileupload-file-name',
  /**
   * Class name of the file size element
   */
  fileSize = 'p-fileupload-file-size',
  /**
   * Class name of the file badge element
   */
  pcFileBadge = 'p-fileupload-file-badge',
  /**
   * Class name of the file actions element
   */
  fileActions = 'p-fileupload-file-actions',
  /**
   * Class name of the file remove button element
   */
  pcFileRemoveButton = 'p-fileupload-file-remove-button',
  /**
   * Class name of the content element in basic mode
   */
  basicContent = 'p-fileupload-basic-content',
}

export interface FileUploadStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from FileUploadStyle.js.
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
  props: Record<string, unknown>
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [`p-fileupload p-fileupload-${props.mode} p-component`],
  header: 'p-fileupload-header',
  pcChooseButton: 'p-fileupload-choose-button',
  pcUploadButton: 'p-fileupload-upload-button',
  pcCancelButton: 'p-fileupload-cancel-button',
  content: 'p-fileupload-content',
  fileList: 'p-fileupload-file-list',
  file: 'p-fileupload-file',
  fileThumbnail: 'p-fileupload-file-thumbnail',
  fileInfo: 'p-fileupload-file-info',
  fileName: 'p-fileupload-file-name',
  fileSize: 'p-fileupload-file-size',
  pcFileBadge: 'p-fileupload-file-badge',
  fileActions: 'p-fileupload-file-actions',
  pcFileRemoveButton: 'p-fileupload-file-remove-button',
  basicContent: 'p-fileupload-basic-content',
}

const fileUploadStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'fileupload',
  style,
  classes,
})

export default fileUploadStyle
