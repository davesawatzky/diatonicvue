/**
 *
 * StyleClass manages CSS classes declaratively to during enter/leave animations or just to toggle classes on an element.
 *
 * [Live Demo](https://primevue.org/styleclass)
 *
 * @module styleclass
 *
 */
import type { DesignToken, HintedString, PassThrough } from '@primevue/core'
import type { DirectiveHooks } from '@primevue/core/basedirective'
import type { PassThroughOptions } from 'primevue/passthrough'
import type { DirectiveBinding, ObjectDirective } from 'vue'
import { addClass, getTargetElement, hasClass, isElement, removeClass } from '@primeuix/utils/dom'
import * as BaseDirectiveModule from '@primevue/core/basedirective'
import StyleClassStyle from 'primevue/styleclass/style'

/**
 * Defines options of StyleClass.
 */
export interface StyleClassOptions {
  /**
   * Selector to define the target element. Available selectors are '@next', '@prev', '@parent' and '@grandparent'.
   */
  selector?: HintedString<'@next' | '@prev' | '@parent' | '@grandparent'> | string | undefined
  /**
   * Style class to add when item begins to get displayed.
   */
  enterFromClass?: string | undefined
  /**
   * Style class to add during enter animation.
   */
  enterActiveClass?: string | undefined
  /**
   * Style class to add when item begins to get displayed.
   */
  enterToClass?: string | undefined
  /**
   * Style class to add when item begins to get hidden.
   */
  leaveFromClass?: string | undefined
  /**
   * Style class to add during leave animation.
   */
  leaveActiveClass?: string | undefined
  /**
   * Style class to add when leave animation is completed.
   */
  leaveToClass?: string | undefined
  /**
   * Special class name to hide an element, only used in slide animation.
   */
  hiddenClass?: string | undefined
  /**
   * Whether to trigger leave animation when outside of the element is clicked.
   * @defaultValue false
   */
  hideOnOutsideClick?: boolean | undefined
  /**
   * Adds or removes a class when no enter-leave animation is required.
   */
  toggleClass?: string | undefined
  /**
   * Whether to trigger leave animation when the target element resized.
   * @defaultValue false
   */
  hideOnResize?: boolean | undefined
  /**
   * Target element to listen resize. Valid values are "window", "document" or target element.
   * @defaultValue window
   */
  resizeSelector?: string | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {StyleClassDirectivePassThroughOptions}
   */
  pt?: PassThrough<StyleClassDirectivePassThroughOptions>
  /**
   * Used to configure passthrough(pt) options of the component.
   * @type {PassThroughOptions}
   */
  ptOptions?: PassThroughOptions
}

/**
 * Custom passthrough(pt) directive options.
 */
export interface StyleClassDirectivePassThroughOptions {
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseDirective.DirectiveHooks}
   */
  hooks?: DirectiveHooks
}

/**
 * Binding of StyleClass directive.
 */
export interface StyleClassDirectiveBinding extends Omit<DirectiveBinding, 'modifiers' | 'value'> {
  /**
   * Value of the StyleClass.
   */
  value?: StyleClassOptions | undefined
}

/**
 * Directive methods — `this` is the flattened directive instance (options +
 * methods spread over the core-injected instance variables), so every method
 * carries an explicit `this` annotation.
 */
interface StyleClassDirectiveMethods {
  bind: (this: StyleClassDirectiveInstance, el: StyleClassElement, binding: StyleClassRuntimeBinding) => void
  unbind: (this: StyleClassDirectiveInstance, el: StyleClassElement) => void
  enter: (this: StyleClassDirectiveInstance, target: StyleClassElement, el: StyleClassElement, binding: StyleClassRuntimeBinding) => void
  leave: (this: StyleClassDirectiveInstance, target: StyleClassElement, binding: StyleClassRuntimeBinding) => void
  bindDocumentListener: (this: StyleClassDirectiveInstance, target: StyleClassElement, el: StyleClassElement, binding: StyleClassRuntimeBinding) => void
  unbindDocumentListener: (this: StyleClassDirectiveInstance, target: StyleClassElement) => void
  bindResizeListener: (this: StyleClassDirectiveInstance, target: StyleClassElement, el: StyleClassElement, binding: StyleClassRuntimeBinding) => void
  unbindResizeListener: (this: StyleClassDirectiveInstance, target: StyleClassElement) => void
  bindWindowResizeListener: (this: StyleClassDirectiveInstance, target: StyleClassElement, binding: StyleClassRuntimeBinding) => void
  unbindWindowResizeListener: (this: StyleClassDirectiveInstance, target: StyleClassElement) => void
  bindElementResizeListener: (this: StyleClassDirectiveInstance, target: StyleClassElement, binding: StyleClassRuntimeBinding) => void
  unbindElementResizeListener: (this: StyleClassDirectiveInstance, target: StyleClassElement) => void
  isVisible: (this: StyleClassDirectiveInstance, target: StyleClassElement) => boolean
  isOutsideClick: (this: StyleClassDirectiveInstance, event: Event, target: StyleClassElement, el: StyleClassElement) => boolean
}

/**
 * Flattened directive instance the hooks and methods run against — the
 * styleclass slice of what `BaseDirective` builds (options + methods spread
 * over `$el`, the resolved target; only the keys StyleClass itself uses are
 * declared here).
 */
interface StyleClassDirectiveInstance extends StyleClassDirectiveMethods {
  $el: StyleClassElement | undefined
}

/**
 * Directive definition accepted by `BaseStyleClass.extend` — the local shape
 * of the core `_extend` options (see the `BaseDirective` bridge below).
 */
interface StyleClassDirectiveDefinition {
  mounted?: (this: StyleClassDirectiveInstance, el: StyleClassElement, binding: StyleClassRuntimeBinding) => void
  unmounted?: (this: StyleClassDirectiveInstance, el: StyleClassElement) => void
  methods: StyleClassDirectiveMethods
}

/**
 * Host element StyleClass binds to and the resolved target it decorates —
 * the directive's bookkeeping state lives on the host
 * (`$_pstyleclass_clicklistener`) and on the target
 * (`$_pstyleclass_enter_animating`/`$_pstyleclass_leave_animating`,
 * `$p_styleclass_*` animation/document/resize listeners and observer).
 */
interface StyleClassElement extends HTMLElement {
  $_pstyleclass_clicklistener?: (() => void) | null
  $_pstyleclass_enter_animating?: boolean
  $p_styleclass_enterlistener?: () => void
  $p_styleclass_entercancellistener?: () => void
  $_pstyleclass_leave_animating?: boolean
  $p_styleclass_leavelistener?: () => void
  $p_styleclass_leavecancellistener?: () => void
  $p_styleclass_documentlistener?: ((event: Event) => void) | null
  $p_styleclass_resizeselector?: Window | Document | Element | null
  $p_styleclass_windowresizelistener?: (() => void) | null
  $p_styleclass_resizeobserver?: ResizeObserver | null
}

/**
 * Binding the hooks actually handle — the runtime reads `binding.value.*`
 * unguarded at every access site (a missing value throws, exactly as in the
 * original runtime). The public `StyleClassDirectiveBinding` stays the
 * consumer contract (AD-3); this local shape mirrors the runtime
 * (AD-7: no behavior change, no invented validation).
 */
interface StyleClassRuntimeBinding {
  value: StyleClassOptions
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
      extend: (name: string, definition: StyleClassDirectiveDefinition) => ObjectDirective
    }
  }
}).default

/**
 * Merged from BaseStyleClass.js — the directive base shared with the
 * passthrough/style pipeline (js-to-ts-parity AD-1 refinement: `Base*`
 * machinery merges into the sibling runtime module, not a generated d.ts).
 */
const BaseStyleClass = BaseDirective.extend({ style: StyleClassStyle })

/**
 * **PrimeVue - StyleClass**
 *
 * _StyleClass manages CSS classes declaratively to during enter/leave animations or just to toggle classes on an element._
 *
 * [Live Demo](https://primevue.org/styleclass/)
 * --- ---
 * ![PrimeVue](https://primefaces.org/cdn/primevue/images/logo-100.png)
 *
 */
const StyleClass: ObjectDirective = BaseStyleClass.extend('styleclass', {
  mounted(this: StyleClassDirectiveInstance, el: StyleClassElement, binding: StyleClassRuntimeBinding) {
    el.setAttribute('data-pd-styleclass', true as unknown as string)

    this.bind(el, binding)
  },
  unmounted(this: StyleClassDirectiveInstance, el: StyleClassElement) {
    this.unbind(el)
  },
  methods: {
    bind(this: StyleClassDirectiveInstance, el: StyleClassElement, binding: StyleClassRuntimeBinding) {
      const target = getTargetElement(binding.value.selector, el) as StyleClassElement

      this.$el = target

      el.$_pstyleclass_clicklistener = () => {
        if (binding.value.toggleClass) {
          if (hasClass(target, binding.value.toggleClass))
            removeClass(target, binding.value.toggleClass)
          else addClass(target, binding.value.toggleClass)
        }
        else {
          if (target.offsetParent === null)
            this.enter(target, el, binding)
          else this.leave(target, binding)
        }
      }

      el.addEventListener('click', el.$_pstyleclass_clicklistener)
    },
    unbind(this: StyleClassDirectiveInstance, el: StyleClassElement) {
      if (el.$_pstyleclass_clicklistener) {
        el.removeEventListener('click', el.$_pstyleclass_clicklistener)
        el.$_pstyleclass_clicklistener = null
      }

      this.unbindResizeListener(el)
      this.unbindDocumentListener(el)
    },
    enter(this: StyleClassDirectiveInstance, target: StyleClassElement, el: StyleClassElement, binding: StyleClassRuntimeBinding) {
      if (binding.value.enterActiveClass) {
        if (!target.$_pstyleclass_enter_animating) {
          target.$_pstyleclass_enter_animating = true

          if (binding.value.enterActiveClass.includes('slidedown')) {
            target.style.height = '0px'
            removeClass(target, binding.value.hiddenClass || binding.value.enterFromClass)
            target.style.maxHeight = `${target.scrollHeight}px`
            addClass(target, binding.value.hiddenClass || binding.value.enterActiveClass)
            target.style.height = ''
          }

          addClass(target, binding.value.enterActiveClass)

          if (binding.value.enterFromClass) {
            removeClass(target, binding.value.enterFromClass)
          }

          target.$p_styleclass_enterlistener = () => {
            removeClass(target, binding.value.enterActiveClass)

            if (binding.value.enterToClass) {
              addClass(target, binding.value.enterToClass)
            }

            target.removeEventListener('animationend', target.$p_styleclass_enterlistener!)
            target.removeEventListener('animationcancel', target.$p_styleclass_entercancellistener!)

            if (binding.value.enterActiveClass!.includes('slidedown')) {
              target.style.maxHeight = ''
            }

            target.$_pstyleclass_enter_animating = false
          }

          target.$p_styleclass_entercancellistener = () => {
            target.removeEventListener('animationcancel', target.$p_styleclass_entercancellistener!)
            target.$_pstyleclass_enter_animating = false
          }

          target.addEventListener('animationend', target.$p_styleclass_enterlistener)
          target.addEventListener('animationcancel', target.$p_styleclass_entercancellistener)
        }
      }
      else {
        if (binding.value.enterFromClass) {
          removeClass(target, binding.value.enterFromClass)
        }

        if (binding.value.enterToClass) {
          addClass(target, binding.value.enterToClass)
        }
      }

      if (binding.value.hideOnOutsideClick) {
        this.bindDocumentListener(target, el, binding)
      }

      if (binding.value.hideOnResize) {
        this.bindResizeListener(target, el, binding)
      }
    },
    leave(this: StyleClassDirectiveInstance, target: StyleClassElement, binding: StyleClassRuntimeBinding) {
      if (binding.value.leaveActiveClass) {
        if (!target.$_pstyleclass_leave_animating) {
          target.$_pstyleclass_leave_animating = true
          addClass(target, binding.value.leaveActiveClass)

          if (binding.value.leaveFromClass) {
            removeClass(target, binding.value.leaveFromClass)
          }

          target.$p_styleclass_leavelistener = () => {
            removeClass(target, binding.value.leaveActiveClass)

            if (binding.value.leaveToClass) {
              addClass(target, binding.value.leaveToClass)
            }

            target.removeEventListener('animationend', target.$p_styleclass_leavelistener!)
            target.removeEventListener('animationcancel', target.$p_styleclass_leavecancellistener!)
            target.$_pstyleclass_leave_animating = false
          }

          target.$p_styleclass_leavecancellistener = () => {
            target.removeEventListener('animationcancel', target.$p_styleclass_leavecancellistener!)
            target.$_pstyleclass_leave_animating = false
          }

          target.addEventListener('animationend', target.$p_styleclass_leavelistener)
          target.addEventListener('animationcancel', target.$p_styleclass_leavecancellistener)
        }
      }
      else {
        if (binding.value.leaveFromClass) {
          removeClass(target, binding.value.leaveFromClass)
        }

        if (binding.value.leaveToClass) {
          addClass(target, binding.value.leaveToClass)
        }
      }

      if (binding.value.hideOnOutsideClick) {
        this.unbindDocumentListener(target)
      }

      if (binding.value.hideOnResize) {
        this.unbindResizeListener(target)
      }
    },
    bindDocumentListener(this: StyleClassDirectiveInstance, target: StyleClassElement, el: StyleClassElement, binding: StyleClassRuntimeBinding) {
      if (!target.$p_styleclass_documentlistener) {
        target.$p_styleclass_documentlistener = (event: Event) => {
          if (!this.isVisible(target) || getComputedStyle(target).getPropertyValue('position') === 'static') {
            this.unbindDocumentListener(target)
          }
          else if (this.isOutsideClick(event, target, el)) {
            this.leave(target, binding)
          }
        }

        target.ownerDocument.addEventListener('click', target.$p_styleclass_documentlistener)
      }
    },
    unbindDocumentListener(this: StyleClassDirectiveInstance, target: StyleClassElement) {
      if (target.$p_styleclass_documentlistener) {
        target.ownerDocument.removeEventListener('click', target.$p_styleclass_documentlistener)
        target.$p_styleclass_documentlistener = null
      }
    },
    bindResizeListener(this: StyleClassDirectiveInstance, target: StyleClassElement, el: StyleClassElement, binding: StyleClassRuntimeBinding) {
      target.$p_styleclass_resizeselector = getTargetElement(binding.value.resizeSelector ?? 'window')

      if (isElement(target.$p_styleclass_resizeselector)) {
        this.bindElementResizeListener(target, binding)
      }
      else {
        this.bindWindowResizeListener(target, binding)
      }
    },
    unbindResizeListener(this: StyleClassDirectiveInstance, target: StyleClassElement) {
      this.unbindWindowResizeListener(target)
      this.unbindElementResizeListener(target)
    },
    bindWindowResizeListener(this: StyleClassDirectiveInstance, target: StyleClassElement, binding: StyleClassRuntimeBinding) {
      if (!target.$p_styleclass_windowresizelistener) {
        target.$p_styleclass_windowresizelistener = () => {
          if (!this.isVisible(target)) {
            this.unbindWindowResizeListener(target)
          }
          else {
            this.leave(target, binding)
          }
        }

        target.ownerDocument.defaultView!.addEventListener('resize', target.$p_styleclass_windowresizelistener)
      }
    },
    unbindWindowResizeListener(this: StyleClassDirectiveInstance, target: StyleClassElement) {
      if (target.$p_styleclass_windowresizelistener) {
        target.ownerDocument.defaultView!.removeEventListener('resize', target.$p_styleclass_windowresizelistener)
        target.$p_styleclass_windowresizelistener = null
      }
    },
    bindElementResizeListener(this: StyleClassDirectiveInstance, target: StyleClassElement, binding: StyleClassRuntimeBinding) {
      if (!target.$p_styleclass_resizeobserver && target.$p_styleclass_resizeselector) {
        let isFirstResize = true

        target.$p_styleclass_resizeobserver = new ResizeObserver(() => {
          if (isFirstResize) {
            isFirstResize = false

            return
          }

          if (this.isVisible(target)) {
            this.leave(target, binding)
          }
        })
        target.$p_styleclass_resizeobserver.observe(target.$p_styleclass_resizeselector as Element)
      }
    },
    unbindElementResizeListener(this: StyleClassDirectiveInstance, target: StyleClassElement) {
      if (target.$p_styleclass_resizeobserver) {
        target.$p_styleclass_resizeobserver.disconnect()
        target.$p_styleclass_resizeobserver = null
      }
    },
    isVisible(this: StyleClassDirectiveInstance, target: StyleClassElement) {
      return target.offsetParent !== null
    },
    isOutsideClick(this: StyleClassDirectiveInstance, event: Event, target: StyleClassElement, el: StyleClassElement) {
      return !el.isSameNode(event.target as Node | null) && !el.contains(event.target as Node | null) && !target.contains(event.target as Node | null)
    },
  },
})

export default StyleClass
