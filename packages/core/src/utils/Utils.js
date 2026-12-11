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

      return vnode.type.extends.props[prop].type === Boolean && props[propName] === ''
        ? true
        : props[propName]
    }
  }

  return null
}
