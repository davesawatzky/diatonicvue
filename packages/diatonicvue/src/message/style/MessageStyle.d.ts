/**
 *
 * Message groups a collection of contents in tabs.
 *
 *
 * @module messagestyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'

export declare enum MessageClasses {
  /**
   * Class name of the root element
   */
  root = 'p-message',
  /**
   * Class name of the content element
   */
  content = 'p-message-content',
  /**
   * Class name of the icon element
   */
  icon = 'p-message-icon',
  /**
   * Class name of the text element
   */
  text = 'p-message-text',
  /**
   * Class name of the close button element
   */
  closeButton = 'p-message-close-button',
  /**
   * Class name of the close icon element
   */
  closeIcon = 'p-message-close-icon',
}
export interface MessageStyle extends BaseStyle {
}
declare const messageStyle: BaseStyle
export default messageStyle
