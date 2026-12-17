/**
 *
 * Focus Trap keeps focus within a certain DOM element while tabbing.
 *
 * [Live Demo](https://primevue.org/focustrap)
 *
 * @module focustrap
 *
 */
import type { DesignToken, PassThrough } from '@primevue/core'
import type { DirectiveHooks } from '@primevue/core/basedirective'
import type { PassThroughOptions } from 'primevue/passthrough'
import type { DirectiveBinding, ObjectDirective } from 'vue'
import { createElement, focus, getFirstFocusableElement, getLastFocusableElement, isFocusableElement } from '@primeuix/utils/dom'
import { isNotEmpty } from '@primeuix/utils/object'
import * as BaseDirectiveModule from '@primevue/core/basedirective'
import FocusTrapStyle from 'primevue/focustrap/style'

export type FocusTrapDirectivePassThroughOptionType = FocusTrapDirectivePassThroughAttributes | null | undefined

/**
 * Defines options of FocusTrap.
 */
export interface FocusTrapOptions {
  /**
   * When present, it specifies that the directive should be disabled.
   * @defaultValue false
   */
  disabled?: boolean | undefined
  /**
   * When disabled, focustrap will not focus by default.
   * @defaultValue false
   */
  autoFocus?: boolean | undefined
  /**
   * Used to specify a custom selector for the element to focus on mount.
   * @defaultValue ''
   */
  autoFocusSelector?: string | undefined
  /**
   * Used to specify the selector for the first focusable element.
   * @defaultValue ''
   */
  firstFocusableSelector?: string | undefined
  /**
   * Used to specify the selector for the last focusable element.
   * @defaultValue ''
   */
  lastFocusableSelector?: string | undefined
  /**
   * Tab index of the hidden focusable elements.
   * @defaultValue 0
   */
  tabIndex?: number | undefined
  /**
   * Callback invoked when focus enters the trapped element.
   */
  onFocusIn?: ((event: FocusEvent) => void) | undefined
  /**
   * Callback invoked when focus leaves the trapped element.
   */
  onFocusOut?: ((event: FocusEvent) => void) | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {FocusTrapDirectivePassThroughOptions}
   */
  pt?: PassThrough<FocusTrapDirectivePassThroughOptions>
  /**
   * Used to configure passthrough(pt) options of the component.
   * @type {PassThroughOptions}
   */
  ptOptions?: PassThroughOptions
}

/**
 * Custom passthrough(pt) options.
 * @see {@link FocusTrapOptions.pt}
 */
export interface FocusTrapDirectivePassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: FocusTrapDirectivePassThroughOptionType
  /**
   * Used to pass attributes to the first focusable element's DOM element.
   */
  firstFocusableElement?: FocusTrapDirectivePassThroughOptionType
  /**
   * Used to pass attributes to the last focusable element's DOM element.
   */
  lastFocusableElement?: FocusTrapDirectivePassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseDirective.DirectiveHooks}
   */
  hooks?: DirectiveHooks
}

/**
 * Custom passthrough attributes for each DOM elements
 */
export interface FocusTrapDirectivePassThroughAttributes {
  [key: string]: any
}

/**
 * Binding of FocusTrap directive.
 */
export interface FocusTrapDirectiveBinding extends Omit<DirectiveBinding, 'modifiers' | 'value'> {
  /**
   * Value of the FocusTrap.
   */
  value?: FocusTrapOptions | undefined
}

/**
 * Directive methods — `this` is the flattened directive instance (options +
 * methods spread over the core-injected instance variables), so every method
 * carries an explicit `this` annotation.
 */
interface FocusTrapDirectiveMethods {
  getComputedSelector: (this: FocusTrapDirectiveInstance, selector?: string) => string
  bind: (this: FocusTrapDirectiveInstance, el: FocusTrapElement, binding: FocusTrapRuntimeBinding) => void
  unbind: (this: FocusTrapDirectiveInstance, el: FocusTrapElement) => void
  autoFocus: (this: FocusTrapDirectiveInstance, options?: FocusTrapOptions) => void
  autoElementFocus: (this: FocusTrapDirectiveInstance, el: FocusTrapElement, binding: FocusTrapRuntimeBinding) => void
  onFirstHiddenElementFocus: (this: FocusTrapDirectiveInstance, event: FocusEvent) => void
  onLastHiddenElementFocus: (this: FocusTrapDirectiveInstance, event: FocusEvent) => void
  createHiddenFocusableElements: (this: FocusTrapDirectiveInstance, el: FocusTrapElement, binding: FocusTrapRuntimeBinding) => void
}

/**
 * Flattened directive instance the hooks and methods run against — the
 * focustrap slice of what `BaseDirective` builds (options + methods spread
 * over `$el`; only the keys FocusTrap itself uses are declared here).
 */
interface FocusTrapDirectiveInstance extends FocusTrapDirectiveMethods {
  $el: FocusTrapElement | undefined
}

/**
 * Directive definition accepted by `BaseFocusTrap.extend` — the local shape
 * of the core `_extend` options (see the `BaseDirective` bridge below).
 */
interface FocusTrapDirectiveDefinition {
  mounted?: (this: FocusTrapDirectiveInstance, el: FocusTrapElement, binding: FocusTrapRuntimeBinding) => void
  updated?: (this: FocusTrapDirectiveInstance, el: FocusTrapElement, binding: FocusTrapRuntimeBinding) => void
  unmounted?: (this: FocusTrapDirectiveInstance, el: FocusTrapElement) => void
  methods: FocusTrapDirectiveMethods
}

/**
 * Host element FocusTrap binds to — the trapped container plus the hidden
 * focusable elements it injects, sharing the `$_pfocustrap_*` bookkeeping
 * namespace (mutation observer, focus listeners, hidden-element links).
 */
interface FocusTrapElement extends HTMLElement {
  $_pfocustrap_mutationobserver?: MutationObserver
  $_pfocustrap_focusinlistener?: ((event: FocusEvent) => void) | null
  $_pfocustrap_focusoutlistener?: ((event: FocusEvent) => void) | null
  $_pfocustrap_focusableselector?: string
  $_pfocustrap_lasthiddenfocusableelement?: HTMLElement
  $_pfocustrap_firsthiddenfocusableelement?: HTMLElement
}

/**
 * Binding the hooks actually handle — the runtime only ever reads
 * `binding.value` (every access site destructures `binding.value || {}`,
 * and `autoFocus` constructs a partial binding itself). The public
 * `FocusTrapDirectiveBinding` stays the consumer contract (AD-3); this
 * local shape mirrors the runtime without demanding the full Vue binding
 * fields (AD-7: no behavior change, no invented validation).
 */
interface FocusTrapRuntimeBinding {
  value?: FocusTrapOptions | undefined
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
      extend: (name: string, definition: FocusTrapDirectiveDefinition) => ObjectDirective
    }
  }
}).default

/**
 * Merged from BaseFocusTrap.js — the directive base shared with the
 * passthrough/style pipeline (js-to-ts-parity AD-1 refinement: `Base*`
 * machinery merges into the sibling runtime module, not a generated d.ts).
 */
const BaseFocusTrap = BaseDirective.extend({ style: FocusTrapStyle })

/**
 * **PrimeVue - FocusTrap**
 *
 * _Focus Trap keeps focus within a certain DOM element while tabbing._
 *
 * [Live Demo](https://primevue.org/focustrap/)
 * --- ---
 * ![PrimeVue](https://primefaces.org/cdn/primevue/images/logo-100.png)
 *
 */
const FocusTrap: ObjectDirective = BaseFocusTrap.extend('focustrap', {
  mounted(this: FocusTrapDirectiveInstance, el: FocusTrapElement, binding: FocusTrapRuntimeBinding) {
    const { disabled } = binding.value || {}

    if (!disabled) {
      this.createHiddenFocusableElements(el, binding)
      this.bind(el, binding)
      this.autoElementFocus(el, binding)
    }

    el.setAttribute('data-pd-focustrap', true as unknown as string)

    this.$el = el
  },
  updated(this: FocusTrapDirectiveInstance, el: FocusTrapElement, binding: FocusTrapRuntimeBinding) {
    const { disabled } = binding.value || {}

    disabled && this.unbind(el)
  },
  unmounted(this: FocusTrapDirectiveInstance, el: FocusTrapElement) {
    this.unbind(el)
  },
  methods: {
    getComputedSelector(this: FocusTrapDirectiveInstance, selector?: string) {
      return `:not(.p-hidden-focusable):not([data-p-hidden-focusable="true"])${selector ?? ''}`
    },
    bind(this: FocusTrapDirectiveInstance, el: FocusTrapElement, binding: FocusTrapRuntimeBinding) {
      const { onFocusIn, onFocusOut } = binding.value || {}

      el.$_pfocustrap_mutationobserver = new MutationObserver((mutationList) => {
        mutationList.forEach((mutation) => {
          if (mutation.type === 'childList' && !el.contains(document.activeElement)) {
            const findNextFocusableElement = (_el: Node): Node | null => {
              const focusableElement = isFocusableElement(_el)
                ? isFocusableElement(_el, this.getComputedSelector(el.$_pfocustrap_focusableselector))
                  ? _el
                  : getFirstFocusableElement(el, this.getComputedSelector(el.$_pfocustrap_focusableselector))
                : getFirstFocusableElement(_el as Element)

              return isNotEmpty(focusableElement)
                ? focusableElement
                : _el.nextSibling && findNextFocusableElement(_el.nextSibling)
            }

            focus(findNextFocusableElement(mutation.nextSibling as Node) as HTMLElement)
          }
        })
      })

      el.$_pfocustrap_mutationobserver.disconnect()
      el.$_pfocustrap_mutationobserver.observe(el, {
        childList: true,
      })

      el.$_pfocustrap_focusinlistener = event => onFocusIn && onFocusIn(event)
      el.$_pfocustrap_focusoutlistener = event => onFocusOut && onFocusOut(event)

      el.addEventListener('focusin', el.$_pfocustrap_focusinlistener)
      el.addEventListener('focusout', el.$_pfocustrap_focusoutlistener)
    },
    unbind(this: FocusTrapDirectiveInstance, el: FocusTrapElement) {
      el.$_pfocustrap_mutationobserver && el.$_pfocustrap_mutationobserver.disconnect()
      el.$_pfocustrap_focusinlistener && el.removeEventListener('focusin', el.$_pfocustrap_focusinlistener) && (el.$_pfocustrap_focusinlistener = null)
      el.$_pfocustrap_focusoutlistener && el.removeEventListener('focusout', el.$_pfocustrap_focusoutlistener) && (el.$_pfocustrap_focusoutlistener = null)
    },
    autoFocus(this: FocusTrapDirectiveInstance, options?: FocusTrapOptions) {
      this.autoElementFocus(this.$el!, {
        value: { ...options, autoFocus: true },
      })
    },
    autoElementFocus(this: FocusTrapDirectiveInstance, el: FocusTrapElement, binding: FocusTrapRuntimeBinding) {
      const { autoFocusSelector = '', firstFocusableSelector = '', autoFocus = false } = binding.value || {}
      let focusableElement = getFirstFocusableElement(el, `[autofocus]${this.getComputedSelector(autoFocusSelector)}`)

      autoFocus && !focusableElement && (focusableElement = getFirstFocusableElement(el, this.getComputedSelector(firstFocusableSelector)))
      focus(focusableElement as HTMLElement)
    },
    onFirstHiddenElementFocus(this: FocusTrapDirectiveInstance, event: FocusEvent) {
      const { currentTarget, relatedTarget } = event
      const hiddenElement = currentTarget as FocusTrapElement
      const focusableElement
        = relatedTarget === hiddenElement.$_pfocustrap_lasthiddenfocusableelement || !this.$el?.contains(relatedTarget as Node | null)
          ? getFirstFocusableElement(hiddenElement.parentElement!, this.getComputedSelector(hiddenElement.$_pfocustrap_focusableselector))
          : hiddenElement.$_pfocustrap_lasthiddenfocusableelement

      focus(focusableElement as HTMLElement)
    },
    onLastHiddenElementFocus(this: FocusTrapDirectiveInstance, event: FocusEvent) {
      const { currentTarget, relatedTarget } = event
      const hiddenElement = currentTarget as FocusTrapElement
      const focusableElement
        = relatedTarget === hiddenElement.$_pfocustrap_firsthiddenfocusableelement || !this.$el?.contains(relatedTarget as Node | null)
          ? getLastFocusableElement(hiddenElement.parentElement!, this.getComputedSelector(hiddenElement.$_pfocustrap_focusableselector))
          : hiddenElement.$_pfocustrap_firsthiddenfocusableelement

      focus(focusableElement as HTMLElement)
    },
    createHiddenFocusableElements(this: FocusTrapDirectiveInstance, el: FocusTrapElement, binding: FocusTrapRuntimeBinding) {
      const { tabIndex = 0, firstFocusableSelector = '', lastFocusableSelector = '' } = binding.value || {}

      const createFocusableElement = (onFocus: ((event: FocusEvent) => void) | undefined) => {
        return createElement('span', {
          'class': 'p-hidden-accessible p-hidden-focusable',
          tabIndex,
          'role': 'presentation',
          'aria-hidden': true,
          'data-p-hidden-accessible': true,
          'data-p-hidden-focusable': true,
          'onFocus': onFocus?.bind(this),
        })! as FocusTrapElement
      }

      const firstFocusableElement = createFocusableElement(this.onFirstHiddenElementFocus)
      const lastFocusableElement = createFocusableElement(this.onLastHiddenElementFocus)

      firstFocusableElement.$_pfocustrap_lasthiddenfocusableelement = lastFocusableElement
      firstFocusableElement.$_pfocustrap_focusableselector = firstFocusableSelector
      firstFocusableElement.setAttribute('data-pc-section', 'firstfocusableelement')

      lastFocusableElement.$_pfocustrap_firsthiddenfocusableelement = firstFocusableElement
      lastFocusableElement.$_pfocustrap_focusableselector = lastFocusableSelector
      lastFocusableElement.setAttribute('data-pc-section', 'lastfocusableelement')

      el.prepend(firstFocusableElement)
      el.append(lastFocusableElement)
    },
  },
})

export default FocusTrap
