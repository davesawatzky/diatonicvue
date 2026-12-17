/**
 *
 * Tooltip directive provides advisory information for a component.
 *
 * [Live Demo](https://primevue.org/tooltip)
 *
 * @module tooltip
 *
 */
import type { DesignToken, PassThrough } from '@primevue/core'
import type { DirectiveHooks } from '@primevue/core/basedirective'
import type { PassThroughOptions } from 'primevue/passthrough'
import type { DirectiveBinding, ObjectDirective } from 'vue'
import { addClass, createElement, fadeIn, findSingle, getAttribute, getOuterHeight, getOuterWidth, getViewport, getWindowScrollLeft, getWindowScrollTop, hasClass, isExist, isTouchDevice, removeClass } from '@primeuix/utils/dom'
import { isEmpty } from '@primeuix/utils/object'
import { uuid } from '@primeuix/utils/uuid'
import { ZIndex } from '@primeuix/utils/zindex'
import * as BaseDirectiveModule from '@primevue/core/basedirective'
import { ConnectedOverlayScrollHandler } from '@primevue/core/utils'
import TooltipStyle from 'primevue/tooltip/style'

export type TooltipDirectivePassThroughOptionType = TooltipDirectivePassThroughAttributes | ((options: TooltipPassThroughMethodOptions) => TooltipDirectivePassThroughAttributes) | null | undefined

/**
 * Custom passthrough(pt) option method.
 */
export interface TooltipPassThroughMethodOptions {
  context: TooltipContext
  /**
   * Defines valid attributes.
   */
  attrs: Record<string, any>
  /**
   * Defines parent options.
   */
  parent: any
  /**
   * Defines passthrough(pt) options in global config.
   */
  global: object | undefined
}

/**
 * Defines options of Tooltip.
 */
export interface TooltipOptions {
  /**
   * Text of the tooltip.
   */
  value?: string | undefined
  /**
   * When present, it specifies that the component should be disabled.
   * @defaultValue false
   */
  disabled?: boolean | undefined
  /**
   * When present, it adds a custom id to the tooltip.
   */
  id?: string | undefined
  /**
   * When present, it adds a custom class to the tooltip.
   */
  class?: string | undefined
  /**
   * By default the tooltip contents are not rendered as text. Set to false to support html tags in the content.
   * @defaultValue true
   */
  escape?: boolean | undefined
  /**
   * Automatically adjusts the element position when there is not enough space on the selected position.
   * @defaultValue true
   */
  fitContent?: boolean | undefined
  /**
   * When present, it adds a custom delay to the tooltip's display.
   * @defaultValue 0
   */
  showDelay?: number | undefined
  /**
   * When present, it adds a custom delay to the tooltip's hiding.
   * @defaultValue 0
   */
  hideDelay?: number | undefined
  /**
   * Whether to hide tooltip when hovering over tooltip content.
   * @defaultValue true
   */
  autoHide?: boolean | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   */
  dt?: DesignToken<any>
  /**
   * Uses to pass attributes to DOM elements inside the component.
   * @type {TooltipDirectivePassThroughOptions}
   */
  pt?: PassThrough<TooltipDirectivePassThroughOptions>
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
 * @see {@link TooltipOptions.pt}
 */
export interface TooltipDirectivePassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: TooltipDirectivePassThroughOptionType
  /**
   * Used to pass attributes to the text's DOM element.
   */
  text?: TooltipDirectivePassThroughOptionType
  /**
   * Used to pass attributes to the arrow's DOM element.
   */
  arrow?: TooltipDirectivePassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseDirective.DirectiveHooks}
   */
  hooks?: DirectiveHooks
}

/**
 * Custom passthrough attributes for each DOM elements
 */
export interface TooltipDirectivePassThroughAttributes {
  [key: string]: any
}

/**
 * Defines current options in Tooltip directive.
 */
export interface TooltipContext {
  /**
   * Current top position state as a boolean.
   */
  top: boolean
  /**
   * Current right position state as a boolean.
   */
  right: boolean
  /**
   * Current bottom position state as a boolean.
   */
  bottom: boolean
  /**
   * Current left position state as a boolean.
   */
  left: boolean
}

/**
 * Defines modifiers of Tooltip.
 */
export interface TooltipDirectiveModifiers {
  /**
   * Right position for Tooltip.
   *  @defaultValue true
   */
  right?: boolean | undefined
  /**
   * Left position for Tooltip.
   *  @defaultValue false
   */
  left?: boolean | undefined
  /**
   * Top position for Tooltip.
   *  @defaultValue false
   */
  top?: boolean | undefined
  /**
   * Bottom position for Tooltip.
   *  @defaultValue false
   */
  bottom?: boolean | undefined
  /**
   * Focus event for Tooltip.
   *  @defaultValue true
   */
  focus?: boolean | undefined
}

/**
 * Binding of Tooltip directive.
 */
export interface TooltipDirectiveBinding extends Omit<DirectiveBinding, 'modifiers' | 'value'> {
  /**
   * Value of the tooltip.
   */
  value?: string | TooltipOptions | undefined
  /**
   * Modifiers of the tooltip.
   * @type {TooltipDirectiveModifiers}
   */
  modifiers?: TooltipDirectiveModifiers | undefined
}

/**
 * Directive methods — `this` is the flattened directive instance (options +
 * methods spread over the core-injected instance variables), so every method
 * carries an explicit `this` annotation. `create`/`unbindEvents` keep their
 * original single-`el` signatures here; the runtime call sites pass an extra
 * `options` argument the implementations ignore, so the extra parameter is
 * declared optional on the interface only (emitted arity stays identical).
 */
interface TooltipDirectiveMethods {
  bindEvents: (this: TooltipDirectiveInstance, el: TooltipElement, options: TooltipRuntimeBinding) => void
  unbindEvents: (this: TooltipDirectiveInstance, el: TooltipElement, options?: TooltipRuntimeBinding) => void
  bindScrollListener: (this: TooltipDirectiveInstance, el: TooltipElement) => void
  unbindScrollListener: (this: TooltipDirectiveInstance, el: TooltipElement) => void
  onMouseEnter: (this: TooltipDirectiveInstance, event: MouseEvent, options: TooltipRuntimeBinding) => void
  onMouseLeave: (this: TooltipDirectiveInstance, event: MouseEvent) => void
  onFocus: (this: TooltipDirectiveInstance, event: FocusEvent, options: TooltipRuntimeBinding) => void
  onBlur: (this: TooltipDirectiveInstance, event: FocusEvent) => void
  onClick: (this: TooltipDirectiveInstance, event: MouseEvent) => void
  onKeydown: (this: TooltipDirectiveInstance, event: KeyboardEvent) => void
  onWindowResize: (this: TooltipDirectiveInstance, el: TooltipElement) => void
  tooltipActions: (this: TooltipDirectiveInstance, el: TooltipElement, options: TooltipRuntimeBinding) => void
  show: (this: TooltipDirectiveInstance, el: TooltipElement, options: TooltipRuntimeBinding, showDelay?: number) => void
  tooltipRemoval: (this: TooltipDirectiveInstance, el: TooltipElement) => void
  hide: (this: TooltipDirectiveInstance, el: TooltipElement, hideDelay?: number) => void
  getTooltipElement: (this: TooltipDirectiveInstance, el: TooltipElement) => TooltipElement | null
  getArrowElement: (this: TooltipDirectiveInstance, el: TooltipElement) => HTMLElement | null
  create: (this: TooltipDirectiveInstance, el: TooltipElement, options?: TooltipRuntimeBinding) => TooltipElement
  remove: (this: TooltipDirectiveInstance, el: TooltipElement) => void
  align: (this: TooltipDirectiveInstance, el: TooltipElement) => void
  getHostOffset: (this: TooltipDirectiveInstance, el: TooltipElement) => { left: number, top: number }
  alignRight: (this: TooltipDirectiveInstance, el: TooltipElement) => void
  alignLeft: (this: TooltipDirectiveInstance, el: TooltipElement) => void
  alignTop: (this: TooltipDirectiveInstance, el: TooltipElement) => void
  alignBottom: (this: TooltipDirectiveInstance, el: TooltipElement) => void
  preAlign: (this: TooltipDirectiveInstance, el: TooltipElement, position: string) => void
  isOutOfBounds: (this: TooltipDirectiveInstance, el: TooltipElement) => boolean
  getTarget: (this: TooltipDirectiveInstance, el: TooltipElement) => TooltipElement
  getModifiers: (this: TooltipDirectiveInstance, options: TooltipRuntimeBinding) => TooltipDirectiveModifiers
}

/**
 * Flattened directive instance the hooks and methods run against — the
 * tooltip slice of what `BaseDirective` builds (options + methods spread over
 * `$el`; only the keys Tooltip itself uses are declared here). `cx`/`ptm`/
 * `isUnstyled`/`$attrSelector` are core-injected (BaseDirective.js spreads
 * them onto every instance); the declared shapes mirror the injection sites.
 */
interface TooltipDirectiveInstance extends TooltipDirectiveMethods {
  $el: TooltipElement | undefined
  $attrSelector: string
  isUnstyled: () => boolean | undefined
  cx: (key?: string) => string | undefined
  ptm: (key?: string, params?: Record<string, unknown>) => Record<string, unknown>
}

/**
 * Directive definition accepted by `BaseTooltip.extend` — the local shape
 * of the core `_extend` options (see the `BaseDirective` bridge below).
 */
interface TooltipDirectiveDefinition {
  beforeMount?: (this: TooltipDirectiveInstance, el: TooltipElement, options: TooltipRuntimeBinding) => void
  updated?: (this: TooltipDirectiveInstance, el: TooltipElement, options: TooltipRuntimeBinding) => void
  unmounted?: (this: TooltipDirectiveInstance, el: TooltipElement, options: TooltipRuntimeBinding) => void
  methods: TooltipDirectiveMethods
}

/**
 * Host/target element the directive binds to, plus the tooltip overlay it
 * spawns — both share the `$_ptooltip_*` bookkeeping namespace, except the
 * window resize listener, which uses the `$_p*` prefix verbatim from the
 * original runtime (`$_pWindowResizeEvent`). Listener fields are nulled
 * (not deleted) by `unbindEvents`; timer fields follow the Ripple
 * `ReturnType<typeof setTimeout>` precedent.
 */
interface TooltipElement extends HTMLElement {
  $_ptooltipModifiers?: TooltipDirectiveModifiers
  $_ptooltipValue?: string
  $_ptooltipDisabled?: boolean
  $_ptooltipEscape?: boolean
  $_ptooltipClass?: string | null
  $_ptooltipFitContent?: boolean
  $_ptooltipIdAttr?: string
  $_ptooltipShowDelay?: number
  $_ptooltipHideDelay?: number
  $_ptooltipAutoHide?: boolean
  $_ptooltipZIndex?: number
  $_ptooltipScrollHandler?: ConnectedOverlayScrollHandler | null
  $_ptooltipFocusEvent?: ((event: FocusEvent) => void) | null
  $_ptooltipBlurEvent?: ((event: FocusEvent) => void) | null
  $_ptooltipMouseEnterEvent?: ((event: MouseEvent) => void) | null
  $_ptooltipMouseLeaveEvent?: ((event: MouseEvent) => void) | null
  $_ptooltipClickEvent?: ((event: MouseEvent) => void) | null
  $_ptooltipKeydownEvent?: ((event: KeyboardEvent) => void) | null
  $_pWindowResizeEvent?: (() => void) | null
  $_ptooltipShowTimer?: ReturnType<typeof setTimeout>
  $_ptooltipHideTimer?: ReturnType<typeof setTimeout>
  $_ptooltipPendingShow?: boolean
  $_ptooltipId?: string | null
  $_ptooltipPosition?: string
}

/**
 * Binding the hooks actually handle — the runtime reads `options.value`
 * (string or object form), `options.modifiers`, `options.arg` and
 * `options.instance.$primevue` (the zIndex config lookup). The public
 * `TooltipDirectiveBinding` stays the consumer contract (AD-3); this local
 * shape mirrors the runtime (AD-7: no behavior change, no invented
 * validation).
 */
interface TooltipRuntimeBinding {
  value?: string | TooltipOptions | undefined
  arg?: DirectiveBinding['arg']
  modifiers?: TooltipDirectiveModifiers | undefined
  instance?: DirectiveBinding['instance']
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
      extend: (name: string, definition: TooltipDirectiveDefinition) => ObjectDirective
    }
  }
}).default

/**
 * Merged from BaseTooltip.js — the directive base shared with the
 * passthrough/style pipeline (js-to-ts-parity AD-1 refinement: `Base*`
 * machinery merges into the sibling runtime module, not a generated d.ts).
 */
const BaseTooltip = BaseDirective.extend({ style: TooltipStyle })

/**
 * **PrimeVue - Tooltip**
 *
 * _Tooltip directive provides advisory information for a component._
 *
 * [Live Demo](https://primevue.org/tooltip/)
 * --- ---
 * ![PrimeVue](https://primefaces.org/cdn/primevue/images/logo-100.png)
 *
 */
const Tooltip: ObjectDirective = BaseTooltip.extend('tooltip', {
  beforeMount(this: TooltipDirectiveInstance, el: TooltipElement, options: TooltipRuntimeBinding) {
    const target = this.getTarget(el)

    target.$_ptooltipModifiers = this.getModifiers(options)

    if (!options.value) {
      return
    }
    else if (typeof options.value === 'string') {
      target.$_ptooltipValue = options.value
      target.$_ptooltipDisabled = false
      target.$_ptooltipEscape = true
      target.$_ptooltipClass = null
      target.$_ptooltipFitContent = true
      target.$_ptooltipIdAttr = `${uuid('pv_id')}_tooltip`
      target.$_ptooltipShowDelay = 0
      target.$_ptooltipHideDelay = 0
      target.$_ptooltipAutoHide = true
    }
    else if (typeof options.value === 'object' && options.value) {
      if (isEmpty(options.value.value) || options.value.value!.trim() === '') {
        return
      }
      else {
        target.$_ptooltipValue = options.value.value
        target.$_ptooltipDisabled = !!options.value.disabled === options.value.disabled
          ? options.value.disabled
          : false
        target.$_ptooltipEscape = !!options.value.escape === options.value.escape
          ? options.value.escape
          : true
        target.$_ptooltipClass = options.value.class || ''
        target.$_ptooltipFitContent = !!options.value.fitContent === options.value.fitContent
          ? options.value.fitContent
          : true
        target.$_ptooltipIdAttr = options.value.id || `${uuid('pv_id')}_tooltip`
        target.$_ptooltipShowDelay = options.value.showDelay || 0
        target.$_ptooltipHideDelay = options.value.hideDelay || 0
        target.$_ptooltipAutoHide = !!options.value.autoHide === options.value.autoHide
          ? options.value.autoHide
          : true
      }
    }

    target.$_ptooltipZIndex = options.instance!.$primevue?.config?.zIndex?.tooltip

    this.bindEvents(target, options)

    el.setAttribute('data-pd-tooltip', true as unknown as string)
  },
  updated(this: TooltipDirectiveInstance, el: TooltipElement, options: TooltipRuntimeBinding) {
    const target = this.getTarget(el)

    target.$_ptooltipModifiers = this.getModifiers(options)
    this.unbindEvents(target)

    if (!options.value) {
      return
    }

    if (typeof options.value === 'string') {
      target.$_ptooltipValue = options.value
      target.$_ptooltipDisabled = false
      target.$_ptooltipEscape = true
      target.$_ptooltipClass = null
      target.$_ptooltipIdAttr = target.$_ptooltipIdAttr || `${uuid('pv_id')}_tooltip`
      target.$_ptooltipShowDelay = 0
      target.$_ptooltipHideDelay = 0
      target.$_ptooltipAutoHide = true

      this.bindEvents(target, options)
    }
    else if (typeof options.value === 'object' && options.value) {
      if (isEmpty(options.value.value) || options.value.value!.trim() === '') {
        this.unbindEvents(target, options)
      }
      else {
        target.$_ptooltipValue = options.value.value
        target.$_ptooltipDisabled = !!options.value.disabled === options.value.disabled
          ? options.value.disabled
          : false
        target.$_ptooltipEscape = !!options.value.escape === options.value.escape
          ? options.value.escape
          : true
        target.$_ptooltipClass = options.value.class || ''
        target.$_ptooltipFitContent = !!options.value.fitContent === options.value.fitContent
          ? options.value.fitContent
          : true
        target.$_ptooltipIdAttr = options.value.id || target.$_ptooltipIdAttr || `${uuid('pv_id')}_tooltip`
        target.$_ptooltipShowDelay = options.value.showDelay || 0
        target.$_ptooltipHideDelay = options.value.hideDelay || 0
        target.$_ptooltipAutoHide = !!options.value.autoHide === options.value.autoHide
          ? options.value.autoHide
          : true

        this.bindEvents(target, options)
      }
    }
  },
  unmounted(this: TooltipDirectiveInstance, el: TooltipElement, options: TooltipRuntimeBinding) {
    const target = this.getTarget(el)

    this.hide(el, 0)
    this.remove(target)
    this.unbindEvents(target, options)

    if (target.$_ptooltipScrollHandler) {
      target.$_ptooltipScrollHandler.destroy()
      target.$_ptooltipScrollHandler = null
    }
  },
  methods: {
    bindEvents(this: TooltipDirectiveInstance, el: TooltipElement, options: TooltipRuntimeBinding) {
      const modifiers = el.$_ptooltipModifiers!

      if (modifiers.focus) {
        el.$_ptooltipFocusEvent = event => this.onFocus(event, options)
        el.$_ptooltipBlurEvent = this.onBlur.bind(this)

        el.addEventListener('focus', el.$_ptooltipFocusEvent!)
        el.addEventListener('blur', el.$_ptooltipBlurEvent!)
      }
      else {
        el.$_ptooltipMouseEnterEvent = event => this.onMouseEnter(event, options)
        el.$_ptooltipMouseLeaveEvent = this.onMouseLeave.bind(this)
        el.$_ptooltipClickEvent = this.onClick.bind(this)

        el.addEventListener('mouseenter', el.$_ptooltipMouseEnterEvent!)
        el.addEventListener('mouseleave', el.$_ptooltipMouseLeaveEvent!)
        el.addEventListener('click', el.$_ptooltipClickEvent!)
      }

      el.$_ptooltipKeydownEvent = this.onKeydown.bind(this)
      el.addEventListener('keydown', el.$_ptooltipKeydownEvent!)

      el.$_pWindowResizeEvent = this.onWindowResize.bind(this, el)
    },
    unbindEvents(this: TooltipDirectiveInstance, el: TooltipElement) {
      const modifiers = el.$_ptooltipModifiers!

      if (modifiers.focus) {
        el.removeEventListener('focus', el.$_ptooltipFocusEvent!)
        el.$_ptooltipFocusEvent = null

        el.removeEventListener('blur', el.$_ptooltipBlurEvent!)
        el.$_ptooltipBlurEvent = null
      }
      else {
        el.removeEventListener('mouseenter', el.$_ptooltipMouseEnterEvent!)
        el.$_ptooltipMouseEnterEvent = null

        el.removeEventListener('mouseleave', el.$_ptooltipMouseLeaveEvent!)
        el.$_ptooltipMouseLeaveEvent = null

        el.removeEventListener('click', el.$_ptooltipClickEvent!)
        el.$_ptooltipClickEvent = null
      }

      el.removeEventListener('keydown', el.$_ptooltipKeydownEvent!)
      window.removeEventListener('resize', el.$_pWindowResizeEvent!)

      if (el.$_ptooltipId) {
        this.remove(el)
      }
    },
    bindScrollListener(this: TooltipDirectiveInstance, el: TooltipElement) {
      if (!el.$_ptooltipScrollHandler) {
        el.$_ptooltipScrollHandler = new ConnectedOverlayScrollHandler(el, () => {
          this.hide(el)
        })
      }

      el.$_ptooltipScrollHandler.bindScrollListener()
    },
    unbindScrollListener(this: TooltipDirectiveInstance, el: TooltipElement) {
      if (el.$_ptooltipScrollHandler) {
        el.$_ptooltipScrollHandler.unbindScrollListener()
      }
    },
    onMouseEnter(this: TooltipDirectiveInstance, event: MouseEvent, options: TooltipRuntimeBinding) {
      const el = event.currentTarget as TooltipElement
      const showDelay = el.$_ptooltipShowDelay

      this.show(el, options, showDelay)
    },
    onMouseLeave(this: TooltipDirectiveInstance, event: MouseEvent) {
      const el = event.currentTarget as TooltipElement
      const hideDelay = el.$_ptooltipHideDelay
      const autoHide = el.$_ptooltipAutoHide

      if (!autoHide) {
        const valid
          = getAttribute(event.target as Element, 'data-pc-name') === 'tooltip'
            || getAttribute(event.target as Element, 'data-pc-section') === 'arrow'
            || getAttribute(event.target as Element, 'data-pc-section') === 'text'
            || getAttribute(event.relatedTarget as Element, 'data-pc-name') === 'tooltip'
            || getAttribute(event.relatedTarget as Element, 'data-pc-section') === 'arrow'
            || getAttribute(event.relatedTarget as Element, 'data-pc-section') === 'text'

        !valid && this.hide(el, hideDelay)
      }
      else {
        this.hide(el, hideDelay)
      }
    },
    onFocus(this: TooltipDirectiveInstance, event: FocusEvent, options: TooltipRuntimeBinding) {
      const el = event.currentTarget as TooltipElement
      const showDelay = el.$_ptooltipShowDelay

      this.show(el, options, showDelay)
    },
    onBlur(this: TooltipDirectiveInstance, event: FocusEvent) {
      const el = event.currentTarget as TooltipElement
      const hideDelay = el.$_ptooltipHideDelay

      this.hide(el, hideDelay)
    },
    onClick(this: TooltipDirectiveInstance, event: MouseEvent) {
      const el = event.currentTarget as TooltipElement
      const hideDelay = el.$_ptooltipHideDelay

      this.hide(el, hideDelay)
    },
    onKeydown(this: TooltipDirectiveInstance, event: KeyboardEvent) {
      const el = event.currentTarget as TooltipElement
      const hideDelay = el.$_ptooltipHideDelay

      event.code === 'Escape' && this.hide(event.currentTarget as TooltipElement, hideDelay)
    },
    onWindowResize(this: TooltipDirectiveInstance, el: TooltipElement) {
      if (!isTouchDevice()) {
        this.hide(el)
      }

      window.removeEventListener('resize', el.$_pWindowResizeEvent!)
    },
    tooltipActions(this: TooltipDirectiveInstance, el: TooltipElement, options: TooltipRuntimeBinding) {
      if (el.$_ptooltipDisabled || !isExist(el) || !el.$_ptooltipPendingShow) {
        return
      }

      el.$_ptooltipPendingShow = false
      this.remove(el)
      const tooltipElement = this.create(el, options)

      this.align(el)
      !this.isUnstyled() && fadeIn(tooltipElement, 250)

      // Legacy `this` alias preserved verbatim (AD-7): the named inner
      // function below needs the directive instance, and `function`
      // declarations don't capture `this` lexically. The rule only applies
      // to .ts files, so the original .js never tripped it.
      // eslint-disable-next-line ts/no-this-alias
      const $this = this

      window.addEventListener('resize', el.$_pWindowResizeEvent!)

      tooltipElement.addEventListener('mouseleave', function onTooltipLeave() {
        $this.hide(el)

        tooltipElement.removeEventListener('mouseleave', onTooltipLeave)
        el.removeEventListener('mouseenter', el.$_ptooltipMouseEnterEvent!)
        setTimeout(() => el.addEventListener('mouseenter', el.$_ptooltipMouseEnterEvent!), 50)
      })

      this.bindScrollListener(el)
      ZIndex.set('tooltip', tooltipElement, el.$_ptooltipZIndex)
    },
    show(this: TooltipDirectiveInstance, el: TooltipElement, options: TooltipRuntimeBinding, showDelay?: number) {
      clearTimeout(el.$_ptooltipShowTimer)
      clearTimeout(el.$_ptooltipHideTimer)

      if (showDelay !== undefined) {
        el.$_ptooltipShowTimer = setTimeout(() => this.tooltipActions(el, options), showDelay)
        el.$_ptooltipPendingShow = true
      }
      else {
        this.tooltipActions(el, options)
        el.$_ptooltipPendingShow = false
      }
    },
    tooltipRemoval(this: TooltipDirectiveInstance, el: TooltipElement) {
      this.remove(el)
      this.unbindScrollListener(el)
      window.removeEventListener('resize', el.$_pWindowResizeEvent!)
    },
    hide(this: TooltipDirectiveInstance, el: TooltipElement, hideDelay?: number) {
      clearTimeout(el.$_ptooltipShowTimer)
      clearTimeout(el.$_ptooltipHideTimer)
      el.$_ptooltipPendingShow = false

      if (hideDelay !== undefined) {
        el.$_ptooltipHideTimer = setTimeout(() => this.tooltipRemoval(el), hideDelay)
      }
      else {
        this.tooltipRemoval(el)
      }
    },
    getTooltipElement(this: TooltipDirectiveInstance, el: TooltipElement) {
      return document.getElementById(el.$_ptooltipId!) as TooltipElement | null
    },
    getArrowElement(this: TooltipDirectiveInstance, el: TooltipElement) {
      const tooltipElement = this.getTooltipElement(el)

      return findSingle(tooltipElement!, '[data-pc-section="arrow"]') as HTMLElement | null
    },
    create(this: TooltipDirectiveInstance, el: TooltipElement) {
      const modifiers = el.$_ptooltipModifiers

      const tooltipArrow = createElement('div', {
        'class': !this.isUnstyled() && this.cx('arrow'),
        'p-bind': this.ptm('arrow', {
          context: modifiers,
        }),
      })!

      const tooltipText = createElement('div', {
        'class': !this.isUnstyled() && this.cx('text'),
        'p-bind': this.ptm('text', {
          context: modifiers,
        }),
      })!

      if (!el.$_ptooltipEscape) {
        tooltipText.innerHTML = el.$_ptooltipValue!
      }
      else {
        tooltipText.innerHTML = ''
        tooltipText.appendChild(document.createTextNode(el.$_ptooltipValue!))
      }

      const container = createElement(
        'div',
        {
          'id': el.$_ptooltipIdAttr,
          'role': 'tooltip',
          'style': {
            display: 'inline-block',
            width: el.$_ptooltipFitContent ? 'fit-content' : undefined,
            pointerEvents: !this.isUnstyled() && el.$_ptooltipAutoHide && 'none',
          },
          'class': [!this.isUnstyled() && this.cx('root'), el.$_ptooltipClass],
          [this.$attrSelector]: '',
          'p-bind': this.ptm('root', {
            context: modifiers,
          }),
        },
        tooltipArrow,
        tooltipText,
      )! as TooltipElement

      document.body.appendChild(container)

      el.$_ptooltipId = container.id
      this.$el = container

      return container
    },
    remove(this: TooltipDirectiveInstance, el: TooltipElement) {
      if (el) {
        const tooltipElement = this.getTooltipElement(el)

        if (tooltipElement && tooltipElement.parentElement) {
          ZIndex.clear(tooltipElement)
          document.body.removeChild(tooltipElement)
        }

        el.$_ptooltipId = null
      }
    },
    align(this: TooltipDirectiveInstance, el: TooltipElement) {
      const modifiers = el.$_ptooltipModifiers!

      if (modifiers.top) {
        this.alignTop(el)

        if (this.isOutOfBounds(el)) {
          this.alignBottom(el)

          if (this.isOutOfBounds(el)) {
            this.alignTop(el)
          }
        }
      }
      else if (modifiers.left) {
        this.alignLeft(el)

        if (this.isOutOfBounds(el)) {
          this.alignRight(el)

          if (this.isOutOfBounds(el)) {
            this.alignTop(el)

            if (this.isOutOfBounds(el)) {
              this.alignBottom(el)

              if (this.isOutOfBounds(el)) {
                this.alignLeft(el)
              }
            }
          }
        }
      }
      else if (modifiers.bottom) {
        this.alignBottom(el)

        if (this.isOutOfBounds(el)) {
          this.alignTop(el)

          if (this.isOutOfBounds(el)) {
            this.alignBottom(el)
          }
        }
      }
      else {
        this.alignRight(el)

        if (this.isOutOfBounds(el)) {
          this.alignLeft(el)

          if (this.isOutOfBounds(el)) {
            this.alignTop(el)

            if (this.isOutOfBounds(el)) {
              this.alignBottom(el)

              if (this.isOutOfBounds(el)) {
                this.alignRight(el)
              }
            }
          }
        }
      }
    },
    getHostOffset(this: TooltipDirectiveInstance, el: TooltipElement) {
      const offset = el.getBoundingClientRect()
      const targetLeft = offset.left + getWindowScrollLeft()
      const targetTop = offset.top + getWindowScrollTop()

      return { left: targetLeft, top: targetTop }
    },
    alignRight(this: TooltipDirectiveInstance, el: TooltipElement) {
      this.preAlign(el, 'right')
      const tooltipElement = this.getTooltipElement(el)!
      const arrowElement = this.getArrowElement(el)!
      const hostOffset = this.getHostOffset(el)
      const left = hostOffset.left + getOuterWidth(el)
      const top = hostOffset.top + (getOuterHeight(el) - getOuterHeight(tooltipElement)) / 2

      tooltipElement.style.left = `${left}px`
      tooltipElement.style.top = `${top}px`

      arrowElement.style.top = '50%'
      arrowElement.style.right = null as unknown as string
      arrowElement.style.bottom = null as unknown as string
      arrowElement.style.left = '0'
    },
    alignLeft(this: TooltipDirectiveInstance, el: TooltipElement) {
      this.preAlign(el, 'left')
      const tooltipElement = this.getTooltipElement(el)!
      const arrowElement = this.getArrowElement(el)!
      const hostOffset = this.getHostOffset(el)
      const left = hostOffset.left - getOuterWidth(tooltipElement)
      const top = hostOffset.top + (getOuterHeight(el) - getOuterHeight(tooltipElement)) / 2

      tooltipElement.style.left = `${left}px`
      tooltipElement.style.top = `${top}px`

      arrowElement.style.top = '50%'
      arrowElement.style.right = '0'
      arrowElement.style.bottom = null as unknown as string
      arrowElement.style.left = null as unknown as string
    },
    alignTop(this: TooltipDirectiveInstance, el: TooltipElement) {
      this.preAlign(el, 'top')
      const tooltipElement = this.getTooltipElement(el)!
      const arrowElement = this.getArrowElement(el)!
      const tooltipWidth = getOuterWidth(tooltipElement)
      const elementWidth = getOuterWidth(el)
      const { width: viewportWidth } = getViewport()
      const hostOffset = this.getHostOffset(el)
      let left = hostOffset.left + (elementWidth - tooltipWidth) / 2
      const top = hostOffset.top - getOuterHeight(tooltipElement)

      if (left < 0) {
        left = 0
      }
      else if (left + tooltipWidth > viewportWidth) {
        left = Math.floor(hostOffset.left + elementWidth - tooltipWidth)
      }

      tooltipElement.style.left = `${left}px`
      tooltipElement.style.top = `${top}px`

      // The center of the target relative to the tooltip
      const elementRelativeCenter = hostOffset.left - this.getHostOffset(tooltipElement).left + elementWidth / 2

      arrowElement.style.top = null as unknown as string
      arrowElement.style.right = null as unknown as string
      arrowElement.style.bottom = '0'
      arrowElement.style.left = `${elementRelativeCenter}px`
    },
    alignBottom(this: TooltipDirectiveInstance, el: TooltipElement) {
      this.preAlign(el, 'bottom')
      const tooltipElement = this.getTooltipElement(el)!
      const arrowElement = this.getArrowElement(el)!
      const tooltipWidth = getOuterWidth(tooltipElement)
      const elementWidth = getOuterWidth(el)
      const { width: viewportWidth } = getViewport()
      const hostOffset = this.getHostOffset(el)

      let left = hostOffset.left + (elementWidth - tooltipWidth) / 2
      const top = hostOffset.top + getOuterHeight(el)

      if (left < 0) {
        left = 0
      }
      else if (left + tooltipWidth > viewportWidth) {
        left = Math.floor(hostOffset.left + elementWidth - tooltipWidth)
      }

      tooltipElement.style.left = `${left}px`
      tooltipElement.style.top = `${top}px`

      // The center of the target relative to the tooltip
      const elementRelativeCenter = hostOffset.left - this.getHostOffset(tooltipElement).left + elementWidth / 2

      arrowElement.style.top = '0'
      arrowElement.style.right = null as unknown as string
      arrowElement.style.bottom = null as unknown as string
      arrowElement.style.left = `${elementRelativeCenter}px`
    },
    preAlign(this: TooltipDirectiveInstance, el: TooltipElement, position: string) {
      const tooltipElement = this.getTooltipElement(el)!

      tooltipElement.style.left = `${-999}px`
      tooltipElement.style.top = `${-999}px`
      removeClass(tooltipElement, `p-tooltip-${tooltipElement.$_ptooltipPosition}`)
      !this.isUnstyled() && addClass(tooltipElement, `p-tooltip-${position}`)
      tooltipElement.$_ptooltipPosition = position
      tooltipElement.setAttribute('data-p-position', position)
    },
    isOutOfBounds(this: TooltipDirectiveInstance, el: TooltipElement) {
      const tooltipElement = this.getTooltipElement(el)!
      const offset = tooltipElement.getBoundingClientRect()
      const targetTop = offset.top
      const targetLeft = offset.left
      const width = getOuterWidth(tooltipElement)
      const height = getOuterHeight(tooltipElement)
      const viewport = getViewport()

      return targetLeft + width > viewport.width || targetLeft < 0 || targetTop < 0 || targetTop + height > viewport.height
    },
    getTarget(this: TooltipDirectiveInstance, el: TooltipElement) {
      return hasClass(el, 'p-inputwrapper')
        ? ((findSingle(el, 'input') ?? el) as TooltipElement)
        : el
    },
    getModifiers(this: TooltipDirectiveInstance, options: TooltipRuntimeBinding) {
      // modifiers
      if (options.modifiers && Object.keys(options.modifiers).length) {
        return options.modifiers
      }

      // arg
      if (options.arg && typeof options.arg === 'object') {
        return Object.entries(options.arg).reduce<Record<string, boolean>>((acc, [key, val]) => {
          if (key === 'event' || key === 'position')
            acc[val as string] = true

          return acc
        }, {})
      }

      return {}
    },
  },
})

export default Tooltip
