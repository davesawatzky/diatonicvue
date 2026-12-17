/**
 *
 * Ripple directive adds ripple effect to the host element.
 *
 * [Live Demo](https://primevue.org/ripple)
 *
 * @module ripple
 *
 */
import type { DesignToken, PassThrough } from '@primevue/core'
import type { DirectiveHooks } from '@primevue/core/basedirective'
import type { PassThroughOptions } from 'primevue/passthrough'
import type { DirectiveBinding, ObjectDirective } from 'vue'
import { addClass, createElement, getAttribute, getHeight, getOffset, getOuterHeight, getOuterWidth, getWidth, removeClass } from '@primeuix/utils/dom'
import * as BaseDirectiveModule from '@primevue/core/basedirective'
import RippleStyle from 'primevue/ripple/style'

export type RippleDirectivePassThroughOptionType = RippleDirectivePassThroughAttributes | null | undefined

/**
 * Defines options of Ripple.
 */
export interface RippleOptions {
  /**
   * It generates scoped CSS variables using design tokens for the component.
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {RippleDirectivePassThroughOptions}
   */
  pt?: PassThrough<RippleDirectivePassThroughOptions>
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
 * @see {@link RippleOptions.pt}
 */
export interface RippleDirectivePassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: RippleDirectivePassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseDirective.DirectiveHooks}
   */
  hooks?: DirectiveHooks
}

/**
 * Custom passthrough attributes for each DOM elements
 */
export interface RippleDirectivePassThroughAttributes {
  [key: string]: any
}

/**
 * Binding of Ripple directive.
 */
export interface RippleDirectiveBinding extends Omit<DirectiveBinding, 'modifiers' | 'value'> {
  /**
   * Value of the Ripple.
   */
  value?: RippleOptions | undefined
}

/**
 * Directive methods — `this` is the flattened directive instance (options +
 * methods spread over the core-injected instance variables), so every method
 * carries an explicit `this` annotation.
 */
interface RippleDirectiveMethods {
  bindEvents: (this: RippleDirectiveInstance, el: HTMLElement) => void
  unbindEvents: (this: RippleDirectiveInstance, el: HTMLElement) => void
  createRipple: (this: RippleDirectiveInstance, el: HTMLElement) => void
  remove: (this: RippleDirectiveInstance, el: HTMLElement) => void
  onMouseDown: (this: RippleDirectiveInstance, event: MouseEvent) => void
  onAnimationEnd: (this: RippleDirectiveInstance, event: AnimationEvent) => void
  getInk: (this: RippleDirectiveInstance, el: HTMLElement | null | undefined) => HTMLElement | undefined
}

/**
 * Flattened directive instance the hooks and methods run against — the
 * ripple slice of what `BaseDirective` builds (options + methods spread over
 * `$host`/`$el`/`$attrSelector`/`ptm`/…; only the keys Ripple itself uses are
 * declared here).
 */
interface RippleDirectiveInstance extends RippleDirectiveMethods {
  $host: HTMLElement
  $el: HTMLElement | undefined
  $attrSelector: string
  timeout: ReturnType<typeof setTimeout> | undefined
  isUnstyled: () => boolean | undefined
  cx: (key?: string) => string | undefined
  ptm: (key?: string, params?: Record<string, unknown>) => Record<string, unknown>
}

/**
 * Directive definition accepted by `BaseRipple.extend` — the local shape
 * of the core `_extend` options (see the `BaseDirective` bridge below).
 */
interface RippleDirectiveDefinition {
  watch?: {
    'config.ripple'?: (this: RippleDirectiveInstance, newValue: boolean) => void
  }
  unmounted?: (this: RippleDirectiveInstance, el: HTMLElement) => void
  timeout?: ReturnType<typeof setTimeout> | undefined
  methods: RippleDirectiveMethods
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
      extend: (name: string, definition: RippleDirectiveDefinition) => ObjectDirective
    }
  }
}).default

/**
 * Merged from BaseRipple.js — the directive base shared with the
 * passthrough/style pipeline (js-to-ts-parity AD-1 refinement: `Base*`
 * machinery merges into the sibling runtime module, not a generated d.ts).
 */
const BaseRipple = BaseDirective.extend({ style: RippleStyle })

/**
 * **PrimeVue - Ripple**
 *
 * _Ripple directive adds ripple effect to the host element._
 *
 * [Live Demo](https://primevue.org/ripple/)
 * --- ---
 * ![PrimeVue](https://primefaces.org/cdn/primevue/images/logo-100.png)
 *
 */
const Ripple: ObjectDirective = BaseRipple.extend('ripple', {
  watch: {
    'config.ripple': function (this: RippleDirectiveInstance, newValue: boolean) {
      if (newValue) {
        this.createRipple(this.$host)
        this.bindEvents(this.$host)

        this.$host.setAttribute('data-pd-ripple', true as unknown as string)
        this.$host.style.overflow = 'hidden'
        this.$host.style.position = 'relative'
      }
      else {
        this.remove(this.$host)
        this.$host.removeAttribute('data-pd-ripple')
      }
    },
  },
  unmounted(this: RippleDirectiveInstance, el: HTMLElement) {
    this.remove(el)
  },
  timeout: undefined,
  methods: {
    bindEvents(this: RippleDirectiveInstance, el: HTMLElement) {
      el.addEventListener('mousedown', this.onMouseDown.bind(this))
    },
    unbindEvents(this: RippleDirectiveInstance, el: HTMLElement) {
      el.removeEventListener('mousedown', this.onMouseDown.bind(this))
    },
    createRipple(this: RippleDirectiveInstance, el: HTMLElement) {
      let ink = this.getInk(el)

      if (!ink) {
        ink = createElement('span', {
          'role': 'presentation',
          'aria-hidden': true,
          'data-p-ink': true,
          'data-p-ink-active': false,
          'class': !this.isUnstyled() && this.cx('root'),
          'onAnimationEnd': this.onAnimationEnd.bind(this),
          [this.$attrSelector]: '',
          'p-bind': this.ptm('root'),
        })!

        el.appendChild(ink)

        this.$el = ink
      }
    },
    remove(this: RippleDirectiveInstance, el: HTMLElement) {
      const ink = this.getInk(el)

      if (ink) {
        this.$host.style.overflow = ''
        this.$host.style.position = ''

        this.unbindEvents(el)
        ink.removeEventListener('animationend', this.onAnimationEnd as EventListener)
        ink.remove()
      }
    },
    onMouseDown(this: RippleDirectiveInstance, event: MouseEvent) {
      const target = event.currentTarget as HTMLElement
      const ink = this.getInk(target)

      if (!ink || getComputedStyle(ink, null).display === 'none') {
        return
      }

      !this.isUnstyled() && removeClass(ink, 'p-ink-active')
      ink.setAttribute('data-p-ink-active', 'false')

      if (!getHeight(ink) && !getWidth(ink)) {
        const d = Math.max(getOuterWidth(target), getOuterHeight(target))

        ink.style.height = `${d}px`
        ink.style.width = `${d}px`
      }

      const offset = getOffset(target) as { top: number, left: number }
      const x = event.pageX - offset.left + document.body.scrollTop - getWidth(ink) / 2
      const y = event.pageY - offset.top + document.body.scrollLeft - getHeight(ink) / 2

      ink.style.top = `${y}px`
      ink.style.left = `${x}px`

      !this.isUnstyled() && addClass(ink, 'p-ink-active')
      ink.setAttribute('data-p-ink-active', 'true')

      this.timeout = setTimeout(() => {
        if (ink) {
          !this.isUnstyled() && removeClass(ink, 'p-ink-active')
          ink.setAttribute('data-p-ink-active', 'false')
        }
      }, 401)
    },
    onAnimationEnd(this: RippleDirectiveInstance, event: AnimationEvent) {
      if (this.timeout) {
        clearTimeout(this.timeout)
      }

      !this.isUnstyled() && removeClass(event.currentTarget as Element, 'p-ink-active')
      ;(event.currentTarget as Element).setAttribute('data-p-ink-active', 'false')
    },
    getInk(this: RippleDirectiveInstance, el: HTMLElement | null | undefined) {
      return el && el.children
        ? ([...el.children].find(child => getAttribute(child, 'data-pc-name') === 'ripple') as HTMLElement | undefined)
        : undefined
    },
  },
})

export default Ripple
