import { EventBus } from '@primeuix/utils/eventbus'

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

// NB: the runtime bus is structurally looser than the published interface —
// EventBusOptions' on/off/emit take a plain `string` action while the
// interface narrows it to `'command' | 'response' | undefined` (`undefined`
// is not a `string`, so neither variance direction holds and the bare
// assignment fails; verified with a standalone tsc probe). The interface is
// the public contract (verbatim from the original types module); the cast
// compiles away — emitted d.ts and runtime untouched (AD-7).
const TerminalService: TerminalServiceOptions = EventBus() as TerminalServiceOptions

export default TerminalService
