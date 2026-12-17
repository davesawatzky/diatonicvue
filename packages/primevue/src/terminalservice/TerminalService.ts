/**
 * [Live Demo](https://www.primevue.org/terminal/)
 *
 * @module terminalservice
 *
 */
/**
 * Confirmation Service methods.
 *
 * @group Model
 *
 */
export interface TerminalServiceOptions {
  /**
   * Displays the terminal using the action options.
   */
  on: (action: 'command' | 'response' | undefined, fn: (evt: unknown) => void) => void
  /**
   * Emits the terminal using the action options.
   */
  emit: (action: 'command' | 'response' | undefined, params?: unknown) => void
  /**
   * Closes the terminal using the action options.
   */
  off: (action: 'command' | 'response' | undefined, fn: (evt: unknown) => void) => void
}

declare const TerminalService: TerminalServiceOptions

export default TerminalService
