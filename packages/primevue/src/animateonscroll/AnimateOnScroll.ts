/**
 *
 * AnimateOnScroll manages CSS classes declaratively to during enter/leave animations on scroll or on page load.
 *
 * [Live Demo](https://primevue.org/animateonscroll)
 *
 * @module animateonscroll
 */
import type { DirectiveHooks } from '@primevue/core/basedirective'
import type { DirectiveBinding, ObjectDirective } from 'vue'
import { addClass, removeClass } from '@primeuix/utils/dom'
import * as BaseDirectiveModule from '@primevue/core/basedirective'
import AnimateOnScrollStyle from 'primevue/animateonscroll/style'

/**
 * Defines options of AnimateOnScroll.
 */
export interface AnimateOnScrollOptions {
  /**
   * Style class to add when item goes into viewport, use white space as a delimeter to define multiple classes.
   */
  enterClass?: string | undefined
  /**
   * Style class to add when item leaves the viewport, use white space as a delimeter to define multiple classes.
   */
  leaveClass?: string | undefined
  /**
   * Specifies the `root` option of the IntersectionObserver API
   */
  root?: Element | Document | null
  /**
   * Specifies the `rootMargin` option of the IntersectionObserver API
   */
  rootMargin?: string
  /**
   * Specifies the `threshold` option of the IntersectionObserver API
   */
  threshold?: ReadonlyArray<number>
}

/**
 * Custom passthrough(pt) directive options.
 */
export interface AnimateOnScrollDirectivePassThroughOptions {
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseDirective.DirectiveHooks}
   */
  hooks?: DirectiveHooks
}

/**
 * Defines modifiers of AnimateOnScroll.
 */
export interface AnimateOnScrollDirectiveModifiers {
  /**
   * Whether the scroll event listener should be removed after initial run.
   *  @defaultValue false
   */
  once?: boolean | undefined
}

/**
 * Binding of AnimateOnScroll directive.
 */
export interface AnimateOnScrollDirectiveBinding extends Omit<DirectiveBinding, 'modifiers' | 'value'> {
  /**
   * Value of the AnimateOnScroll.
   */
  value?: AnimateOnScrollOptions | undefined
  /**
   * Modifiers of the AnimateOnScroll.
   * @type {AnimateOnScrollDirectiveModifiers}
   */
  modifiers?: AnimateOnScrollDirectiveModifiers | undefined
}

/**
 * Directive methods — `this` is the flattened directive instance (options +
 * methods spread over the core-injected instance variables), so every method
 * carries an explicit `this` annotation.
 */
interface AnimateOnScrollDirectiveMethods {
  bindAnimationEvents: (this: AnimateOnScrollDirectiveInstance) => void
  bindIntersectionObserver: (this: AnimateOnScrollDirectiveInstance) => void
  enter: (this: AnimateOnScrollDirectiveInstance) => void
  leave: (this: AnimateOnScrollDirectiveInstance) => void
  unbindAnimationEvents: (this: AnimateOnScrollDirectiveInstance) => void
  /**
   * The optional `el` parameter models the legacy extra argument at the
   * `enter()` call site (`unbindIntersectionObserver(this.$el)`); the
   * implementation ignores it, matching the original JS.
   */
  unbindIntersectionObserver: (this: AnimateOnScrollDirectiveInstance, el?: HTMLElement) => void
}

/**
 * Flattened directive instance the hooks and methods run against — the
 * animateonscroll slice of what `BaseDirective` builds (options + methods
 * spread over `$el`/`$value`/`$modifiers` plus the observer bookkeeping; only
 * the keys AnimateOnScroll itself uses are declared here).
 */
interface AnimateOnScrollDirectiveInstance extends AnimateOnScrollDirectiveMethods {
  $value: AnimateOnScrollOptions
  $el: HTMLElement
  $modifiers: AnimateOnScrollDirectiveModifiers
  observer: IntersectionObserver | undefined
  resetObserver: IntersectionObserver | undefined
  isObserverActive: boolean
  animationState: 'enter' | 'leave' | undefined
  animationEndListener: (() => void) | undefined
}

/**
 * Directive definition accepted by `BaseAnimateOnScroll.extend` — the local
 * shape of the core `_extend` options (see the `BaseDirective` bridge below).
 */
interface AnimateOnScrollDirectiveDefinition {
  created?: (this: AnimateOnScrollDirectiveInstance) => void
  mounted?: (this: AnimateOnScrollDirectiveInstance) => void
  unmounted?: (this: AnimateOnScrollDirectiveInstance) => void
  observer?: IntersectionObserver | undefined
  resetObserver?: IntersectionObserver | undefined
  isObserverActive?: boolean
  animationState?: 'enter' | 'leave' | undefined
  animationEndListener?: (() => void) | undefined
  methods: AnimateOnScrollDirectiveMethods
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
      extend: (name: string, definition: AnimateOnScrollDirectiveDefinition) => ObjectDirective
    }
  }
}).default

/**
 * Merged from BaseAnimateOnScroll.js — the directive base shared with the
 * passthrough/style pipeline (js-to-ts-parity AD-1 refinement: `Base*`
 * machinery merges into the sibling runtime module, not a generated d.ts).
 */
const BaseAnimateOnScroll = BaseDirective.extend({ style: AnimateOnScrollStyle })

/**
 * **PrimeVue - AnimateOnScroll**
 *
 * _AnimateOnScroll manages CSS classes declaratively to during enter/leave animations on scroll or on page load._
 *
 * [Live Demo](https://primevue.org/animateonscroll/)
 * --- ---
 * ![PrimeVue](https://primefaces.org/cdn/primevue/images/logo-100.png)
 *
 */
const AnimateOnScroll: ObjectDirective = BaseAnimateOnScroll.extend('animateonscroll', {
  created(this: AnimateOnScrollDirectiveInstance) {
    this.$value = this.$value || {}
    this.$el.style.opacity = this.$value.enterClass ? '0' : ''
  },
  mounted(this: AnimateOnScrollDirectiveInstance) {
    this.$el.setAttribute('data-pd-animateonscroll', true as unknown as string)

    this.bindIntersectionObserver()
  },
  unmounted(this: AnimateOnScrollDirectiveInstance) {
    this.unbindAnimationEvents()
    this.unbindIntersectionObserver()
  },
  observer: undefined,
  resetObserver: undefined,
  isObserverActive: false,
  animationState: undefined,
  animationEndListener: undefined,
  methods: {
    bindAnimationEvents(this: AnimateOnScrollDirectiveInstance) {
      if (!this.animationEndListener) {
        this.animationEndListener = () => {
          removeClass(this.$el, [this.$value.enterClass, this.$value.leaveClass])
          !this.$modifiers.once && this.resetObserver!.observe(this.$el)
          this.unbindAnimationEvents()
        }

        this.$el.addEventListener('animationend', this.animationEndListener)
      }
    },
    bindIntersectionObserver(this: AnimateOnScrollDirectiveInstance) {
      const { root, rootMargin, threshold = 0.5 } = this.$value
      // The published `threshold` shape (ReadonlyArray<number>) and the
      // IntersectionObserver option (number | number[]) are bridged here —
      // the runtime passes the value through untouched.
      const options = { root, rootMargin, threshold: threshold as number | number[] }

      // States
      this.observer = new IntersectionObserver(([entry]) => {
        if (this.isObserverActive) {
          if (entry.boundingClientRect.top > 0) {
            entry.isIntersecting
              ? this.enter()
              : this.leave()
          }
        }
        else if (entry.isIntersecting) {
          this.enter()
        }

        this.isObserverActive = true
      }, options)

      setTimeout(() => this.observer!.observe(this.$el), 0)

      // Reset
      this.resetObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.boundingClientRect.top > 0 && !entry.isIntersecting) {
            this.$el.style.opacity = this.$value.enterClass ? '0' : ''
            removeClass(this.$el, [this.$value.enterClass, this.$value.leaveClass])

            this.resetObserver!.unobserve(this.$el)
          }

          this.animationState = undefined
        },
        { ...options, threshold: 0 },
      )
    },
    enter(this: AnimateOnScrollDirectiveInstance) {
      if (this.animationState !== 'enter' && this.$value.enterClass) {
        this.$el.style.opacity = ''
        removeClass(this.$el, this.$value.leaveClass)
        addClass(this.$el, this.$value.enterClass)

        this.$modifiers.once && this.unbindIntersectionObserver(this.$el)

        this.bindAnimationEvents()
        this.animationState = 'enter'
      }
    },
    leave(this: AnimateOnScrollDirectiveInstance) {
      if (this.animationState !== 'leave' && this.$value.leaveClass) {
        this.$el.style.opacity = this.$value.enterClass ? '0' : ''
        removeClass(this.$el, this.$value.enterClass)
        addClass(this.$el, this.$value.leaveClass)

        this.bindAnimationEvents()
        this.animationState = 'leave'
      }
    },
    unbindAnimationEvents(this: AnimateOnScrollDirectiveInstance) {
      if (this.animationEndListener) {
        this.$el.removeEventListener('animationend', this.animationEndListener)
        this.animationEndListener = undefined
      }
    },
    unbindIntersectionObserver(this: AnimateOnScrollDirectiveInstance) {
      this.observer?.unobserve(this.$el)
      this.resetObserver?.unobserve(this.$el)
      this.isObserverActive = false
    },
  },
})

export default AnimateOnScroll
