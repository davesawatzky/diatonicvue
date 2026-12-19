import { $dt } from '@primeuix/styled'
import * as utils from '@primeuix/utils'

/**
 *
 * Utils module
 *
 * @module utils
 *
 */
export function blockBodyScroll(): void {
  utils.blockBodyScroll({ variableName: $dt('scrollbar.width').name })
}

export function unblockBodyScroll(): void {
  utils.unblockBodyScroll({ variableName: $dt('scrollbar.width').name })
}
