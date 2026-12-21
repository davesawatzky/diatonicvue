import { getScrollableParents } from 'diatonicuix/utils/dom'
import { isNotEmpty } from 'diatonicuix/utils/object'
import { uuid } from 'diatonicuix/utils/uuid'

export * from 'diatonicuix/utils'

export class ConnectedOverlayScrollHandler {
  /** @internal */
  private declare element: Element | null | undefined
  /** @internal */
  private declare listener: ((event: Event) => void) | null
  /** @internal */
  private declare scrollableParents: Element[] | null

  constructor(element: Element | null | undefined, listener: (event: Event) => void = () => {}) {
    this.element = element
    this.listener = listener
  }

  bindScrollListener(): void {
    this.scrollableParents = getScrollableParents(this.element as Element)

    for (let i = 0; i < this.scrollableParents.length; i++) {
      this.scrollableParents[i].addEventListener('scroll', this.listener as EventListener)
    }
  }

  unbindScrollListener(): void {
    if (this.scrollableParents) {
      for (let i = 0; i < this.scrollableParents.length; i++) {
        this.scrollableParents[i].removeEventListener('scroll', this.listener as EventListener)
      }
    }
  }

  destroy(): void {
    this.unbindScrollListener()
    this.element = null
    this.listener = null
    this.scrollableParents = null
  }
}

// Cast-only shapes for HelperSet's internals (the component graph and the
// slot views its traversal walks); elided from the d.ts emit — the published
// surface keeps the pre-merge declarations verbatim.
interface HelperSetVNode {
  key?: unknown
  type: { name?: string }
  children?: HelperSetVNode[]
}

interface HelperSetComponent {
  vnode: HelperSetVNode
  parent?: HelperSetComponent
}

interface HelperSetSlotView {
  default?: () => HelperSetVNode[]
}

export class HelperSet {
  /** @internal */
  private helpers: Set<HelperSetComponent>
  /** @internal */
  private type?: string

  constructor(options: { init?: any, type?: string }) {
    this.helpers = new Set(options.init)
    this.type = options.type
  }

  add(instance: any): void {
    this.helpers.add(instance)
  }

  update() {
    // @todo
  }

  delete(instance: any): void {
    this.helpers.delete(instance)
  }

  clear(): void {
    this.helpers.clear()
  }

  get(parentInstance?: any, slots?: any): any[] | null | undefined {
    const children = this._get(parentInstance, slots)
    const computed = children
      ? this._recursive([...this.helpers], children)
      : null

    return isNotEmpty(computed)
      ? computed
      : null
  }

  /** @internal */
  private _isMatched(instance: HelperSetComponent | undefined, key: unknown): boolean {
    const parent = instance?.parent

    return parent?.vnode?.key === key || (parent && this._isMatched(parent, key)) || false
  }

  /** @internal */
  private _get(parentInstance?: { $slots?: HelperSetSlotView }, slots?: HelperSetSlotView) {
    return (slots || parentInstance?.$slots)?.default?.() || null
  }

  /** @internal */
  private _recursive(helpers: HelperSetComponent[] = [], children: HelperSetVNode[] = []) {
    let components: HelperSetVNode[] = []

    children.forEach((child) => {
      if (Array.isArray(child.children)) {
        components = components.concat(this._recursive(helpers, child.children))
      }
      else if (child.type.name === this.type) {
        components.push(child)
      }
      else if (isNotEmpty(child.key)) {
        components = components.concat(helpers.filter(c => this._isMatched(c, child.key)).map(c => c.vnode))
      }
    })

    return components
  }
}

export function getVNodeProp(vnode: any, prop: string): any {
  if (vnode) {
    const props = vnode.props

    if (props) {
      const kebabProp = prop.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
      const propName = Object.hasOwn(props, kebabProp)
        ? kebabProp
        : prop

      // Legacy Options API components declare props on their `extends` base
      // (one hop — the original read `extends.props` verbatim); <script setup>
      // components declare props directly on their type, so fall back to
      // `type.props`. Undeclared props degrade to the raw vnode value instead
      // of throwing.
      const declaredProps = vnode.type.extends?.props ?? vnode.type.props

      return declaredProps?.[prop]?.type === Boolean && props[propName] === ''
        ? true
        : props[propName]
    }
  }

  return null
}

/**
 * @deprecated since v4.3.0. Use `uuid` from diatonicuix/utils instead.
 * @param {string} prefix
 * @return {string}
 */
export function UniqueComponentId(prefix = 'pv_id_') {
  return uuid(prefix)
}
