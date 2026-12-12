export { default as ConnectedOverlayScrollHandler } from './ConnectedOverlayScrollHandler'
export { default as HelperSet } from './HelperSet'
export { default as UniqueComponentId } from './UniqueComponentId'
export * from '@primeuix/utils'

export function getVNodeProp(vnode, prop) {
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
