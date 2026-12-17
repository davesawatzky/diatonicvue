/**
 *
 * A keyfilter is a directive used to block individual keystrokes based on a pattern.
 *
 * [Live Demo](https://primevue.org/keyfilter)
 *
 * @module keyfilter
 *
 */
import type { DesignToken, PassThrough } from '@primevue/core'
import type { DirectiveHooks } from '@primevue/core/basedirective'
import type { PassThroughOptions } from 'primevue/passthrough'
import type { DirectiveBinding, ObjectDirective } from 'vue'
import { isAttributeEquals } from '@primeuix/utils/dom'
import * as BaseDirectiveModule from '@primevue/core/basedirective'
import KeyFilterStyle from 'primevue/keyfilter/style'

export type KeyFilterDirectivePassThroughOptionType = KeyFilterDirectivePassThroughAttributes | null | undefined

/**
 * Defines options of KeyFilter.
 */
export interface KeyFilterOptions {
  /**
   * Sets the pattern for key filtering.
   * @defaultValue null
   */
  pattern?: RegExp | undefined
  /**
   * When enabled, instead of blocking keys, input is validated internally to test against the regular expression.
   * @defaultValue false
   */
  validateOnly?: boolean
  /**
   * It generates scoped CSS variables using design tokens for the component.
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {KeyFilterDirectivePassThroughOptions}
   */
  pt?: PassThrough<KeyFilterDirectivePassThroughOptions>
  /**
   * Used to configure passthrough(pt) options of the component.
   * @type {PassThroughOptions}
   */
  ptOptions?: PassThroughOptions
  /**
   * When enabled, it removes component related styles in the core.
   * @defaultValue false
   */
  unstyled?: boolean
}

/**
 * Custom passthrough(pt) options.
 * @see {@link KeyFilterOptions.pt}
 */
export interface KeyFilterDirectivePassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: KeyFilterDirectivePassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseDirective.DirectiveHooks}
   */
  hooks?: DirectiveHooks
}

/**
 * Custom passthrough attributes for each DOM elements
 */
export interface KeyFilterDirectivePassThroughAttributes {
  [key: string]: any
}

/**
 * Defines modifiers of KeyFilter directive.
 */
export interface KeyFilterModifiers {
  /**
   * Positive integer pattern for KeyFilter directive.
   *  @defaultValue false
   */
  pint?: RegExp | undefined
  /**
   * Integer pattern for KeyFilter directive.
   *  @defaultValue false
   */
  int?: RegExp | undefined
  /**
   * Positive number pattern for KeyFilter directive.
   *  @defaultValue false
   */
  pnum?: RegExp | undefined
  /**
   * Money pattern for KeyFilter directive.
   *  @defaultValue false
   */
  money?: RegExp | undefined
  /**
   * Number pattern for KeyFilter directive.
   *  @defaultValue false
   */
  num?: RegExp | undefined
  /**
   * Hexadecimal pattern for KeyFilter directive.
   *  @defaultValue false
   */
  hex?: RegExp | undefined
  /**
   * Email pattern for KeyFilter directive.
   *  @defaultValue false
   */
  email?: RegExp | undefined
  /**
   * Alphabetic pattern for KeyFilter directive.
   *  @defaultValue false
   */
  alpha?: RegExp | undefined
  /**
   * Alphanumeric pattern for KeyFilter directive.
   *  @defaultValue false
   */
  alphanum?: RegExp | undefined
}

/**
 * Binding of KeyFilter directive.
 */
export interface KeyFilterDirectiveBinding extends Omit<DirectiveBinding, 'modifiers' | 'value'> {
  /**
   * Value of the KeyFilter.
   */
  value?: string | KeyFilterOptions | undefined
  /**
   * Modifiers of the KeyFilter.
   * @type {KeyFilterModifiers}
   */
  modifiers?: KeyFilterModifiers | undefined
}

/**
 * Host element KeyFilter binds to — an `inputtext` or `textarea` root plus
 * the directive's own bookkeeping state (`$_pkeyfilter*`) and cached event
 * handlers (`$_keyfilter*Event`).
 */
interface KeyFilterElement extends HTMLElement {
  value: string
  selectionStart: number | null
  selectionEnd: number | null
  $_pkeyfilterModifier?: string
  $_pkeyfilterPattern?: RegExp | ''
  $_pkeyfilterValidateOnly?: boolean
  $_pkeyfilterComposing?: boolean
  $_keyfilterKeydownEvent: ((event: KeyboardEvent) => void) | null
  $_keyfilterPasteEvent: ((event: ClipboardEvent) => void) | null
  $_keyfilterInputEvent: ((event: Event) => void) | null
  $_keyfilterCompositionStartEvent: ((event: CompositionEvent) => void) | null
  $_keyfilterCompositionEndEvent: ((event: CompositionEvent) => void) | null
}

/**
 * Directive methods — `this` is the flattened directive instance (options +
 * methods spread over the core-injected instance variables), so every method
 * carries an explicit `this` annotation.
 */
interface KeyFilterDirectiveMethods {
  getTarget: (this: KeyFilterDirectiveInstance, el: KeyFilterElement) => KeyFilterElement | null
  getModifiers: (this: KeyFilterDirectiveInstance, options: KeyFilterDirectiveBinding) => string
  /**
   * The `''` arm models the legacy empty-pattern guard (`regex === ''`) in
   * the hooks — a binding value of `''` disables filtering.
   */
  getRegex: (this: KeyFilterDirectiveInstance, target: KeyFilterElement) => RegExp | ''
  bindEvents: (this: KeyFilterDirectiveInstance, el: KeyFilterElement) => void
  unbindEvents: (this: KeyFilterDirectiveInstance, el: KeyFilterElement, options?: KeyFilterDirectiveBinding) => void
  onCompositionStart: (this: KeyFilterDirectiveInstance, event: CompositionEvent, target: KeyFilterElement) => void
  onCompositionEnd: (this: KeyFilterDirectiveInstance, event: CompositionEvent, target: KeyFilterElement) => void
  onInput: (this: KeyFilterDirectiveInstance, event: Event, target: KeyFilterElement) => void
  onKeydown: (this: KeyFilterDirectiveInstance, event: KeyboardEvent, target: KeyFilterElement) => void
  onPaste: (this: KeyFilterDirectiveInstance, event: ClipboardEvent, target: KeyFilterElement) => void
}

/**
 * Flattened directive instance the hooks and methods run against — the
 * keyfilter slice of what `BaseDirective` builds (options + methods spread
 * over `$name`/`$binding`/`ptm`/…; only the keys KeyFilter itself uses are
 * declared here).
 */
interface KeyFilterDirectiveInstance extends KeyFilterDirectiveMethods {
  DEFAULT_PATTERNS: Record<string, RegExp>
}

/**
 * Directive definition accepted by `BaseKeyFilter.extend` — the local shape
 * of the core `_extend` options (see the `BaseDirective` bridge below).
 */
interface KeyFilterDirectiveDefinition {
  beforeMount?: (this: KeyFilterDirectiveInstance, el: KeyFilterElement, options: KeyFilterDirectiveBinding) => void
  updated?: (this: KeyFilterDirectiveInstance, el: KeyFilterElement, options: KeyFilterDirectiveBinding) => void
  unmounted?: (this: KeyFilterDirectiveInstance, el: KeyFilterElement, options: KeyFilterDirectiveBinding) => void
  DEFAULT_PATTERNS: Record<string, RegExp>
  methods: KeyFilterDirectiveMethods
}

/**
 * AD-5 bridge (js-to-ts-parity): the core `basedirective` types module
 * declares the hook/instance interfaces but no default export, so a default
 * import resolves to a synthetic namespace without `extend`. Bridge the
 * runtime module's actual shape locally — no untyped escapes, no core
 * churn — until core grows a proper enabler type (escalation path recorded
 * in the campaign plan).
 */
const BaseDirective = (BaseDirectiveModule as unknown as {
  default: {
    extend: (options?: { style?: unknown }) => {
      extend: (name: string, definition: KeyFilterDirectiveDefinition) => ObjectDirective
    }
  }
}).default

/**
 * Merged from BaseKeyFilter.js — the directive base shared with the
 * passthrough/style pipeline (js-to-ts-parity AD-1 refinement: `Base*`
 * machinery merges into the sibling runtime module, not a generated d.ts).
 */
const BaseKeyFilter = BaseDirective.extend({ style: KeyFilterStyle })

/**
 * **PrimeVue - KeyFilter**
 *
 * _A keyfilter is a directive used to block individual keystrokes based on a pattern._
 *
 * [Live Demo](https://primevue.org/keyfilter/)
 * --- ---
 * ![PrimeVue](https://primefaces.org/cdn/primevue/images/logo-100.png)
 *
 */
const KeyFilter: ObjectDirective = BaseKeyFilter.extend('keyfilter', {
  beforeMount(this: KeyFilterDirectiveInstance, el: KeyFilterElement, options: KeyFilterDirectiveBinding) {
    const target = this.getTarget(el)

    if (!target)
      return

    target.$_pkeyfilterModifier = this.getModifiers(options)

    if (options.value !== undefined) {
      // Duck-typed at runtime: the binding value is either a KeyFilterOptions
      // object or a bare pattern — the casts mirror the original JS reads.
      const value = options.value as KeyFilterOptions

      target.$_pkeyfilterPattern = value.pattern || (options.value as unknown as RegExp)
      target.$_pkeyfilterValidateOnly = value.validateOnly || false
    }

    this.bindEvents(target)

    target.setAttribute('data-pd-keyfilter', true as unknown as string)
  },
  updated(this: KeyFilterDirectiveInstance, el: KeyFilterElement, options: KeyFilterDirectiveBinding) {
    const target = this.getTarget(el)

    if (!target)
      return

    target.$_pkeyfilterModifier = this.getModifiers(options)
    this.unbindEvents(el, options)

    if (options.value !== undefined) {
      const value = options.value as KeyFilterOptions

      target.$_pkeyfilterPattern = value.pattern || (options.value as unknown as RegExp)
      target.$_pkeyfilterValidateOnly = value.validateOnly || false
    }

    this.bindEvents(target)
  },
  unmounted(this: KeyFilterDirectiveInstance, el: KeyFilterElement, options: KeyFilterDirectiveBinding) {
    this.unbindEvents(el, options)
  },
  DEFAULT_PATTERNS: {
    pint: /\d/,
    int: /[\d-]/,
    pnum: /[\d.]/,
    money: /[\d.\s,]/,
    num: /[\d-.]/,
    hex: /[0-9a-f]/i,
    email: /[\w.-@]/,
    alpha: /[a-z_]/i,
    alphanum: /[a-z0-9_]/,
  },
  methods: {
    getTarget(this: KeyFilterDirectiveInstance, el: KeyFilterElement) {
      return isAttributeEquals(el, 'data-pc-name', 'inputtext') || isAttributeEquals(el, 'data-pc-name', 'textarea')
        ? el
        : null
    },
    getModifiers(this: KeyFilterDirectiveInstance, options: KeyFilterDirectiveBinding) {
      if (options.modifiers && Object.keys(options.modifiers).length) {
        return Object.keys(options.modifiers)[Object.keys(options.modifiers).length - 1]
      }

      return ''
    },
    getRegex(this: KeyFilterDirectiveInstance, target: KeyFilterElement) {
      return target.$_pkeyfilterPattern
        ? target.$_pkeyfilterPattern
        : target.$_pkeyfilterModifier ? this.DEFAULT_PATTERNS[target.$_pkeyfilterModifier] : /./
    },
    bindEvents(this: KeyFilterDirectiveInstance, el: KeyFilterElement) {
      el.$_keyfilterKeydownEvent = event => this.onKeydown(event, el)
      el.$_keyfilterPasteEvent = event => this.onPaste(event, el)
      el.$_keyfilterInputEvent = event => this.onInput(event, el)
      el.$_keyfilterCompositionStartEvent = event => this.onCompositionStart(event, el)
      el.$_keyfilterCompositionEndEvent = event => this.onCompositionEnd(event, el)

      el.addEventListener('keypress', el.$_keyfilterKeydownEvent)
      el.addEventListener('paste', el.$_keyfilterPasteEvent)
      el.addEventListener('input', el.$_keyfilterInputEvent)
      el.addEventListener('compositionstart', el.$_keyfilterCompositionStartEvent)
      el.addEventListener('compositionend', el.$_keyfilterCompositionEndEvent)
    },
    unbindEvents(this: KeyFilterDirectiveInstance, el: KeyFilterElement) {
      el.removeEventListener('keypress', el.$_keyfilterKeydownEvent!)
      el.removeEventListener('paste', el.$_keyfilterPasteEvent!)
      el.removeEventListener('input', el.$_keyfilterInputEvent!)
      el.removeEventListener('compositionstart', el.$_keyfilterCompositionStartEvent!)
      el.removeEventListener('compositionend', el.$_keyfilterCompositionEndEvent!)

      el.$_keyfilterKeydownEvent = null
      el.$_keyfilterPasteEvent = null
      el.$_keyfilterInputEvent = null
      el.$_keyfilterCompositionStartEvent = null
      el.$_keyfilterCompositionEndEvent = null
    },
    onCompositionStart(this: KeyFilterDirectiveInstance, event: CompositionEvent, target: KeyFilterElement) {
      target.$_pkeyfilterComposing = true
    },
    onCompositionEnd(this: KeyFilterDirectiveInstance, event: CompositionEvent, target: KeyFilterElement) {
      target.$_pkeyfilterComposing = false
      this.onInput(event, target)
    },
    onInput(this: KeyFilterDirectiveInstance, event: Event, target: KeyFilterElement) {
      if (target.$_pkeyfilterComposing)
        return

      const regex = this.getRegex(target)

      if (regex && !regex.test(target.value)) {
        // remove invalid character e.g. ~ "
        target.value = target.value.slice(0, -1)
      }
    },
    onKeydown(this: KeyFilterDirectiveInstance, event: KeyboardEvent, target: KeyFilterElement) {
      if (event.ctrlKey || event.altKey || event.metaKey || event.key === 'Tab') {
        return
      }

      const regex = this.getRegex(target)

      if (regex === '') {
        return
      }

      let testKey = `${event.key}`

      if (target.$_pkeyfilterValidateOnly) {
        testKey = `${target.value.substring(0, target.selectionStart!)}${event.key}${target.value.substring(target.selectionEnd!)}`
      }

      if (!regex.test(testKey)) {
        // runs before @update:modelValue emit
        event.preventDefault()
      }
    },
    onPaste(this: KeyFilterDirectiveInstance, event: ClipboardEvent, target: KeyFilterElement) {
      const regex = this.getRegex(target)

      if (regex === '') {
        return
      }

      const clipboard = event.clipboardData!.getData('text')

      if (target.$_pkeyfilterValidateOnly) {
        const newValue = `${target.value.substring(0, target.selectionStart!)}${clipboard}${target.value.substring(target.selectionEnd!)}`

        if (!regex.test(newValue)) {
          event.preventDefault()
        }
      }
      else {
        for (let i = 0; i < clipboard.length; i++) {
          if (!regex.test(clipboard[i])) {
            event.preventDefault()

            return
          }
        }
      }
    },
  },
})

export default KeyFilter
