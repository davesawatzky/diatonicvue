import { $dt } from 'diatonicuix/styled'
import * as utils from 'diatonicuix/utils'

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
