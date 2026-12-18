/**
 *
 * Terminal is a text based user interface.
 *
 * [Live Demo](https://www.primevue.org/terminal)
 *
 * @module terminalstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/terminal'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum TerminalClasses {
  /**
   * Class name of the root element
   */
  root = 'p-terminal',
  /**
   * Class name of the welcome message element
   */
  welcomeMessage = 'p-terminal-welcome-message',
  /**
   * Class name of the command list element
   */
  commandList = 'p-terminal-command-list',
  /**
   * Class name of the command element
   */
  command = 'p-terminal-command',
  /**
   * Class name of the command value element
   */
  commandValue = 'p-terminal-command-value',
  /**
   * Class name of the command response element
   */
  commandResponse = 'p-terminal-command-response',
  /**
   * Class name of the prompt element
   */
  prompt = 'p-terminal-prompt',
  /**
   * Class name of the prompt label element
   */
  promptLabel = 'p-terminal-prompt-label',
  /**
   * Class name of the prompt value element
   */
  promptValue = 'p-terminal-prompt-value',
}

export interface TerminalStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from TerminalStyle.js.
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

const classes = {
  root: 'p-terminal p-component',
  welcomeMessage: 'p-terminal-welcome-message',
  commandList: 'p-terminal-command-list',
  command: 'p-terminal-command',
  commandValue: 'p-terminal-command-value',
  commandResponse: 'p-terminal-command-response',
  prompt: 'p-terminal-prompt',
  promptLabel: 'p-terminal-prompt-label',
  promptValue: 'p-terminal-prompt-value',
}

const terminalStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'terminal',
  style,
  classes,
})

export default terminalStyle
