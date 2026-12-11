import BaseComponent from '@primevue/core/basecomponent'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import { mount } from '@vue/test-utils'
import { defineComponent, h, provide, ref } from 'vue'

/**
 * Parity spec: Options API `BaseComponent` backbone vs the
 * `useBaseComponent()` composable. Every test mounts both shapes side by
 * side with the same props and asserts the observable surface matches —
 * this is the contract the converted component families rely on.
 */

// Legacy shape — extends BaseComponent exactly like the real families do.
const LegacyComp = {
  name: 'LegacyComp',
  extends: BaseComponent,
  render() {
    return h('div', { class: this.ptm('root')?.class }, 'legacy')
  },
}

// Composable shape — the conversion target for every family.
function makeComposableComp() {
  let base
  const Comp = defineComponent({
    name: 'ComposableComp',
    props: { ...baseComponentProps },
    setup(props) {
      base = useBaseComponent(props)
      return () => h('div', { class: base.ptm('root')?.class }, 'composable')
    },
  })

  return {
    Comp,
    getBase: () => base,
  }
}

describe('useBaseComponent() parity with BaseComponent', () => {
  it('resolves object pt identically', () => {
    const pt = {
      root: { class: 'parity-root' },
    }

    const legacy = mount(LegacyComp, {
      props: { pt },
    })
    const { Comp } = makeComposableComp()
    const comp = mount(Comp, {
      props: { pt },
    })

    expect(comp.find('div').classes()).toEqual(['parity-root'])
    expect(legacy.find('div').classes()).toEqual(comp.find('div').classes())
  })

  it('resolves function pt identically and flows the instance into callbacks', () => {
    const seen = []
    const pt = {
      root: (params) => {
        seen.push(params.instance)
        return {
          class: params.instance?.$props ? 'fn-ok' : 'fn-no',
        }
      },
    }

    const legacy = mount(LegacyComp, {
      props: { pt },
    })
    const { Comp } = makeComposableComp()
    const comp = mount(Comp, {
      props: { pt },
    })

    expect(comp.find('div').classes()).toEqual(['fn-ok'])
    expect(legacy.find('div').classes()).toEqual(comp.find('div').classes())

    // Both callback receivers expose the same surface: $props, uid, ptm.
    expect(seen).toHaveLength(2)
    for (const instance of seen) {
      expect(instance.$props).toBeTruthy()
      expect(instance.uid).toBeTruthy()
      expect(typeof instance.ptm).toBe('function')
    }
  })

  it('fires lifecycle hooks in the same order', () => {
    // NB: hooks must not return a value — `_hook()` resolves them through
    // `_getOptionValue()` (which invokes the function) and then calls the
    // *return value* if truthy. Statement bodies return undefined, so the
    // hook fires exactly once on both sides (legacy quirk, mirrored 1:1).
    const makePt = calls => ({
      root: { class: 'hooked' },
      hooks: {
        onBeforeCreate: () => { calls.push('beforeCreate') },
        onCreated: () => { calls.push('created') },
        onMounted: () => { calls.push('mounted') },
      },
    })

    const legacyCalls = []
    mount(LegacyComp, {
      props: {
        pt: makePt(legacyCalls),
      },
    })
    expect(legacyCalls).toEqual(['beforeCreate', 'created', 'mounted'])

    const compCalls = []
    const { Comp } = makeComposableComp()
    mount(Comp, {
      props: {
        pt: makePt(compCalls),
      },
    })
    expect(compCalls).toEqual(['beforeCreate', 'created', 'mounted'])
  })

  it('exposes $params and the host instance facade (composable contract)', () => {
    let base
    const Comp = defineComponent({
      name: 'SurfaceComp',
      props: { label: String, ...baseComponentProps },
      setup(props) {
        base = useBaseComponent(props, {
          state: { count: 3 },
          exposed: {
            doubled: ref(6),
            name: 'surf',
          },
        })
        return () => h('div')
      },
    })

    mount(Comp, {
      props: { label: 'L' },
    })

    expect(base.$params.value.state).toEqual({ count: 3 })
    expect(base.$params.value.instance).toBe(base.hostInstance)

    const host = base.hostInstance
    expect(host.$props.label).toBe('L')
    expect(host.doubled).toBe(6) // refs unwrap through the facade
    expect(host.name).toBe('surf')
    expect(host.uid).toBe(base.uid)
    expect(typeof host.$emit).toBe('function') // falls through to the component proxy
  })

  describe('provide/inject parity', () => {
    const Child = {
      name: 'ParityChild',
      inject: ['$parentInstance'],
      render() {
        const p = this.$parentInstance
        return h('span', { class: `label-${p?.$props?.label ?? 'none'}-count-${p?.count ?? 'none'}` })
      },
    }

    const LegacyParent = {
      name: 'LegacyParent',
      extends: BaseComponent,
      props: { label: String },
      data() {
        return { count: 9 }
      },
      provide() {
        return { $parentInstance: this }
      },
      render() {
        return h(Child)
      },
    }

    const ComposableParent = defineComponent({
      name: 'ComposableParent',
      props: { label: String, ...baseComponentProps },
      setup(props) {
        const base = useBaseComponent(props, {
          exposed: {
            count: ref(9),
          },
        })
        provide('$parentInstance', base.hostInstance)
        return () => h(Child)
      },
    })

    it('child sees the same surface through $parentInstance', () => {
      const legacy = mount(LegacyParent, {
        props: { label: 'X' },
      })
      const comp = mount(ComposableParent, {
        props: { label: 'X' },
      })

      expect(comp.find('span').classes()).toEqual(['label-X-count-9'])
      expect(legacy.find('span').classes()).toEqual(comp.find('span').classes())
    })
  })

  describe('template-ref channel (instance.exposed = hostInstance)', () => {
    const mountWithRef = (Comp, props = {}) => {
      const inner = ref(null)
      const Harness = defineComponent({
        setup() {
          return () => h(Comp, { ...props, ref: inner })
        },
      })

      mount(Harness)

      return inner
    }

    it('legacy Options API refs expose the full instance surface (anchor)', () => {
      const inner = mountWithRef(LegacyComp)

      expect(typeof inner.value.ptm).toBe('function')
      expect(typeof inner.value.$emit).toBe('function')
    })

    it('composable refs see props, exposed members, facade members and $ builtins', () => {
      let base
      const Comp = defineComponent({
        name: 'RefChannelComp',
        props: { label: String, ...baseComponentProps },
        setup(props) {
          base = useBaseComponent(props, {
            state: { count: 3 },
            exposed: {
              doubled: ref(6),
            },
          })
          return () => h('div')
        },
      })
      const inner = mountWithRef(Comp, { label: 'L' })
      const vm = inner.value

      // props are readable again (the Options API proxy used to expose them)
      expect(vm.label).toBe('L')
      expect('label' in vm).toBe(true)
      // exposed members are unwrapped on read
      expect(vm.doubled).toBe(6)
      expect('doubled' in vm).toBe(true)
      // facade members
      expect(typeof vm.ptm).toBe('function')
      expect(typeof vm.cx).toBe('function')
      expect(vm.uid).toBe(base.uid)
      expect(vm.$params.state).toEqual({ count: 3 })
      // $ builtins via the publicPropertiesMap fallback
      expect(typeof vm.$emit).toBe('function')
      expect(vm.$el).toBeTruthy()
    })

    it('narrows the surface: script-setup bindings and Options API internals stay off', () => {
      // <script setup> compiles its setup return with __isScriptSetup, which
      // Vue's public-instance traps deliberately exclude from the surface —
      // the facade inherits that rule through its `instance.proxy` fallback
      const ScriptSetupLike = defineComponent({
        name: 'ScriptSetupLike',
        props: { ...baseComponentProps },
        setup(props) {
          useBaseComponent(props)
          const state = {
            secret: ref('x'),
          }
          Object.defineProperty(state, '__isScriptSetup', {
            enumerable: false,
            value: true,
          })

          return state
        },
        render() {
          return h('div')
        },
      })
      const a = mountWithRef(ScriptSetupLike).value

      expect(a.secret).toBeUndefined()
      expect('secret' in a).toBe(false)

      // the Options API backbone leaked these through refs; the facade
      // deliberately narrows to the public subset
      const Comp = defineComponent({
        name: 'PrivateComp',
        props: { ...baseComponentProps },
        setup(props) {
          useBaseComponent(props)

          return () => h('div')
        },
      })
      const b = mountWithRef(Comp).value

      expect(b._getPT).toBeUndefined()
      expect('_getPT' in b).toBe(false)
      expect(b._hook).toBeUndefined()
      expect('_hook' in b).toBe(false)
    })
  })
})
