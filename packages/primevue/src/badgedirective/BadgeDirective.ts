/**
 *
 * Badge directive is a small status indicator for another element.
 *
 * [Live Demo](https://primevue.org/badge)
 *
 * @module badgedirective
 */
import type { DesignToken, PassThrough } from '@primevue/core'
import type { DirectiveHooks } from '@primevue/core/basedirective'
import type { PassThroughOptions } from 'primevue/passthrough'
import type { DirectiveBinding, ObjectDirective } from 'vue'
import { addClass, createElement, hasClass, removeClass } from '@primeuix/utils/dom'
import { uuid } from '@primeuix/utils/uuid'
import * as BaseDirectiveModule from '@primevue/core/basedirective'
import BadgeDirectiveStyle from 'primevue/badgedirective/style'

export type BadgeDirectivePassThroughOptionType = BadgeDirectivePassThroughAttributes | ((options: BadgeDirectivePassThroughMethodOptions) => BadgeDirectivePassThroughAttributes) | null | undefined

/**
 * Custom passthrough(pt) option method.
 */
export interface BadgeDirectivePassThroughMethodOptions {
  context: BadgeContext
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
 * Defines options of Badge.
 */
export interface BadgeDirectiveOptions {
  /**
   * It generates scoped CSS variables using design tokens for the component.
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {BadgeDirectivePassThroughOptions}
   */
  pt?: PassThrough<BadgeDirectivePassThroughOptions>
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
 * @see {@link BadgeDirectiveOptions.pt}
 */
export interface BadgeDirectivePassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: BadgeDirectivePassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseDirective.DirectiveHooks}
   */
  hooks?: DirectiveHooks
}

/**
 * Custom passthrough attributes for each DOM elements
 */
export interface BadgeDirectivePassThroughAttributes {
  [key: string]: any
}

/**
 * Defines current options in Badge directive.
 */
export interface BadgeContext {
  /**
   * Current info state as a boolean.
   * @defaultValue true
   */
  info: boolean
  /**
   * Current success state as a boolean.
   * @defaultValue false
   */
  success: boolean
  /**
   * Current warn state as a boolean.
   * @defaultValue false
   */
  warn: boolean
  /**
   * Current danger state as a boolean.
   * @defaultValue false
   */
  danger: boolean
  /**
   * Current gutter state as a boolean.
   */
  nogutter: boolean
  /**
   * Current dot state as a boolean.
   */
  dot: boolean
}

/**
 * Defines modifiers of Badge directive.
 */
export interface BadgeDirectiveModifiers {
  /**
   * Info severity for Badge directive.
   *  @defaultValue true
   */
  info?: boolean | undefined
  /**
   * Success severity for Badge directive.
   * @defaultValue false
   */
  success?: boolean | undefined
  /**
   * warn severity for Badge directive.
   *  @defaultValue false
   */
  warn?: boolean | undefined
  /**
   * Danger severity for Badge directive.
   *  @defaultValue false
   */
  danger?: boolean | undefined
}

/**
 * Binding of Badge directive.
 */
export interface BadgeDirectiveBinding extends Omit<DirectiveBinding, 'modifiers' | 'value'> {
  /**
   * Value of the Badge.
   */
  value?: string | BadgeDirectiveOptions | undefined
  /**
   * Modifiers of the Badge.
   * @type {BadgeDirectiveModifiers}
   */
  modifiers?: BadgeDirectiveModifiers | undefined
}

/**
 * Element the badge directive decorates — `mounted` stashes the generated
 * badge id and the resolved badge value on it (`$_pbadgeId`/`$_badgeValue`).
 */
interface BadgeHostElement extends HTMLElement {
  $_pbadgeId?: string
  $_badgeValue?: string | number
}

/**
 * Binding the hooks actually handle — the public `BadgeDirectiveBinding`
 * types `value` as `string | BadgeDirectiveOptions`, but the directive
 * duck-types whatever it is given (the spec binds a number). The public type
 * stays the consumer contract (AD-3); this local shape mirrors the runtime
 * (AD-7: no behavior change, no invented validation).
 */
interface BadgeDirectiveRuntimeBinding {
  value?: string | number | { value?: string | number } | null
  oldValue?: string | number | { value?: string | number } | null
  modifiers: BadgeDirectiveModifiers
}

/**
 * Flattened directive instance the hooks run against — the badge slice of
 * what `BaseDirective` builds (options spread over `$el`/`$attrSelector`/
 * `isUnstyled`/`cx`/`ptm`; only the keys BadgeDirective itself uses are
 * declared here).
 */
interface BadgeDirectiveInstance {
  $el: HTMLElement
  $attrSelector: string
  isUnstyled: () => boolean | undefined
  cx: (key?: string) => string | undefined
  ptm: (key?: string, params?: Record<string, unknown>) => Record<string, unknown>
}

/**
 * Directive definition accepted by `BaseBadgeDirective.extend` — the local
 * shape of the core `_extend` options (see the `BaseDirective` bridge below).
 */
interface BadgeDirectiveDefinition {
  mounted?: (this: BadgeDirectiveInstance, el: BadgeHostElement, binding: BadgeDirectiveRuntimeBinding) => void
  updated?: (this: BadgeDirectiveInstance, el: BadgeHostElement, binding: BadgeDirectiveRuntimeBinding) => void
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
      extend: (name: string, definition: BadgeDirectiveDefinition) => ObjectDirective
    }
  }
}).default

/**
 * Merged from BaseBadgeDirective.js — the directive base shared with the
 * passthrough/style pipeline (js-to-ts-parity AD-1 refinement: `Base*`
 * machinery merges into the sibling runtime module, not a generated d.ts).
 */
const BaseBadgeDirective = BaseDirective.extend({ style: BadgeDirectiveStyle })

/**
 * **PrimeVue - BadgeDirective**
 *
 * _Badge directive is a small status indicator for another element._
 *
 * [Live Demo](https://primevue.org/badge/)
 * --- ---
 * ![PrimeVue](https://primefaces.org/cdn/primevue/images/logo-100.png)
 *
 */
const BadgeDirective: ObjectDirective = BaseBadgeDirective.extend('badge', {
  mounted(this: BadgeDirectiveInstance, el: BadgeHostElement, binding: BadgeDirectiveRuntimeBinding) {
    console.warn('Deprecated since v4. Use OverlayBadge component instead.')
    const id = `${uuid('pv_id')}_badge`

    const badge = createElement('span', {
      id,
      'class': !this.isUnstyled() && this.cx('root'),
      [this.$attrSelector]: '',
      'p-bind': this.ptm('root', {
        context: {
          ...binding.modifiers,
          nogutter: String(binding.value).length === 1,
          dot: binding.value == null,
        },
      }),
    })!

    el.$_pbadgeId = badge.getAttribute('id')!

    for (const modifier in binding.modifiers) {
      !this.isUnstyled() && addClass(badge, `p-badge-${modifier}`)
    }

    if (binding.value != null) {
      if (typeof binding.value === 'object')
        el.$_badgeValue = binding.value.value
      else el.$_badgeValue = binding.value
      badge.appendChild(document.createTextNode(el.$_badgeValue as string))

      if (String(el.$_badgeValue).length === 1 && !this.isUnstyled()) {
        !this.isUnstyled() && addClass(badge, 'p-badge-circle')
      }
    }
    else {
      !this.isUnstyled() && addClass(badge, 'p-badge-dot')
    }

    el.setAttribute('data-pd-badge', true as unknown as string)
    !this.isUnstyled() && addClass(el, 'p-overlay-badge')
    el.setAttribute('data-p-overlay-badge', 'true')
    el.appendChild(badge)

    this.$el = badge
  },
  updated(this: BadgeDirectiveInstance, el: BadgeHostElement, binding: BadgeDirectiveRuntimeBinding) {
    !this.isUnstyled() && addClass(el, 'p-overlay-badge')
    el.setAttribute('data-p-overlay-badge', 'true')

    if (binding.oldValue !== binding.value) {
      const badge = document.getElementById(el.$_pbadgeId!)!

      if (typeof binding.value === 'object')
        el.$_badgeValue = binding.value!.value
      else el.$_badgeValue = binding.value

      if (!this.isUnstyled()) {
        if (el.$_badgeValue) {
          if (hasClass(badge, 'p-badge-dot'))
            removeClass(badge, 'p-badge-dot')

          if ((el.$_badgeValue as string).length === 1)
            addClass(badge, 'p-badge-circle')
          else removeClass(badge, 'p-badge-circle')
        }
        else if (!el.$_badgeValue && !hasClass(badge, 'p-badge-dot')) {
          addClass(badge, 'p-badge-dot')
        }
      }

      badge.innerHTML = ''
      badge.appendChild(document.createTextNode(el.$_badgeValue as string))
    }
  },
})

export default BadgeDirective
