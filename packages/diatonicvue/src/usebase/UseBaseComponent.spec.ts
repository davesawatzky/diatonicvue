import type { UseBaseComponentReturn } from '@diatonicvue/core/usebase'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { AppConfig, Component } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { mount } from '@vue/test-utils'
import { defineComponent, h, provide, ref } from 'vue'

/**
 * Pure-composable contract spec for the `useBaseComponent()` backbone — the
 * Composition API equivalent of the retired Options API `BaseComponent`.
 * (Replaces the former side-by-side parity spec; the legacy mounts are gone
 * with the base, so every test now pins the composable contract directly.)
 *
 * Coverage: PT resolution (self object/function pt, global ⊕ self ⊕ datasets,
 * ptOptions mergeSections/mergeProps), PT lifecycle hooks,
 * `$params`/`$style`/`$id`/`isUnstyled`, style load/unload, the
 * provide/inject chain, and the template-ref channel
 * (`instance.exposed = hostInstance`).
 */

// The host facade the pt callback's `params.instance` carries (the fields the
// "function pt" test reads).
interface PtHost {
  $props?: unknown
  uid?: number
  ptm?: unknown
}

// The injected `$parentInstance` facade shape the ChainChild render reads.
interface ChainChildHost {
  $parentInstance?: {
    $props?: { label?: string }
    count?: number
  }
}

// The ref channel hands back the host facade; the tests read the public subset
// below (props, unwrapped exposed members, PT API, $ builtins).
interface RefChannelVm {
  label?: string
  doubled?: number
  ptm?: unknown
  cx?: unknown
  uid?: number
  $params: { state: unknown }
  $emit?: unknown
  $el?: unknown
}

// The narrowed surface the "narrows the ref surface" test probes: script-setup
// bindings and Options API internals must stay off the facade.
interface PrivateVm {
  secret?: unknown
  _getPT?: unknown
  _hook?: unknown
}

describe('useBaseComponent()', () => {
  it('resolves the component own object pt section', () => {
    const pt = {
      root: { class: 'parity-root' },
    }

    const Comp = defineComponent({
      name: 'OwnPtComp',
      props: { ...baseComponentProps },
      setup(props) {
        const base = useBaseComponent(props)
        return () => h('div', { class: base.ptm('root')?.class }, 'own-pt')
      },
    })
    const wrapper = mount(Comp, {
      props: { pt },
    })

    expect(wrapper.find('div').classes()).toEqual(['parity-root'])
  })

  it('resolves function pt and flows the host instance into callbacks', () => {
    const seen: PtHost[] = []
    const pt = {
      root: (params: { instance: PtHost }) => {
        seen.push(params.instance)
        return {
          class: params.instance?.$props ? 'fn-ok' : 'fn-no',
        }
      },
    }

    const Comp = defineComponent({
      name: 'FnPtComp',
      props: { ...baseComponentProps },
      setup(props) {
        const base = useBaseComponent(props)
        return () => h('div', { class: base.ptm('root')?.class }, 'fn-pt')
      },
    })
    const wrapper = mount(Comp, {
      props: { pt },
    })

    expect(wrapper.find('div').classes()).toEqual(['fn-ok'])

    // The callback receiver is the host facade: $props, uid, ptm.
    expect(seen).toHaveLength(1)
    const instance = seen[0]

    expect(instance.$props).toBeTruthy()
    expect(instance.uid).toBeTruthy()
    expect(typeof instance.ptm).toBe('function')
  })

  it('resolves global + self + dataset sections (ptm)', () => {
    let base!: UseBaseComponentReturn
    const Comp = defineComponent({
      name: 'GlobalSelfComp',
      props: { ...baseComponentProps },
      setup(props) {
        base = useBaseComponent(props)
        return () => h('div')
      },
    })

    mount(Comp, {
      props: {
        pt: {
          root: { role: 'parity-self' },
        },
      },
      global: {
        config: {
          globalProperties: {
            $diatonicvue: {
              config: {
                pt: {
                  GlobalSelfComp: {
                    root: { class: 'global-root' },
                  },
                },
              },
            },
          } as unknown as AppConfig['globalProperties'],
        },
      },
    })

    const resolved = base.ptm('root')

    // global (config pt) + self (component pt) — shallow spread, per key.
    // NB: a plain key for the self layer — Vue's mergeProps normalizes
    // string `style` values into objects on the way through.
    expect(resolved.class).toBe('global-root')
    expect(resolved.role).toBe('parity-self')
    // datasets
    expect(resolved['data-pc-section']).toBe('root')
    expect(resolved['data-pc-name']).toBe('globalselfcomp')
    expect(resolved[base.$attrSelector]).toBe('')
  })

  it('honors ptOptions mergeProps and the mergeSections fallback', () => {
    const mountWithPtOptions = (ptOptions: PassThroughOptions) => {
      let base!: UseBaseComponentReturn
      const Comp = defineComponent({
        name: 'OptComp',
        props: { ...baseComponentProps },
        setup(props) {
          base = useBaseComponent(props)
          return () => h('div')
        },
      })

      mount(Comp, {
        props: {
          pt: {
            root: { role: 'parity-self' },
          },
          ptOptions,
        },
        global: {
          config: {
            globalProperties: {
              $diatonicvue: {
                config: {
                  pt: {
                    OptComp: {
                      root: { class: 'global-root' },
                    },
                  },
                },
              },
            } as unknown as AppConfig['globalProperties'],
          },
        },
      })

      return base
    }

    // mergeSections:false does NOT drop the global layer while a self
    // section exists — the `mergeSections || (!mergeSections && self)`
    // clause (1:1 with the Options API backbone) only skips global when
    // self is falsy.
    const noMerge = mountWithPtOptions({ mergeSections: false })
    const noMergeResult = noMerge.ptm('root')

    expect(noMergeResult.class).toBe('global-root')
    expect(noMergeResult.role).toBe('parity-self')

    // mergeProps: the callback receives (global, self, datasets) and its
    // return value becomes the resolved section.
    const mergeFn = vi.fn((_globalProps: Record<string, unknown>, _selfProps: Record<string, unknown>, _datasets: Record<string, unknown>) => ({ merged: true }))
    const withMergeProps = mountWithPtOptions({ mergeProps: mergeFn })
    const merged = withMergeProps.ptm('root')

    expect(merged).toEqual({ merged: true })
    expect(mergeFn).toHaveBeenCalledTimes(1)
    expect(mergeFn.mock.calls[0][0]).toEqual({ class: 'global-root' })
    expect(mergeFn.mock.calls[0][1]).toEqual({ role: 'parity-self' })
    expect(mergeFn.mock.calls[0][2]['data-pc-section']).toBe('root')
  })

  it('fires PT lifecycle hooks in order', () => {
    const calls: string[] = []
    const pt = {
      root: { class: 'hooked' },
      hooks: {
        onBeforeCreate: () => { calls.push('beforeCreate') },
        onCreated: () => { calls.push('created') },
        onMounted: () => { calls.push('mounted') },
      },
    }

    const Comp = defineComponent({
      name: 'HookComp',
      props: { ...baseComponentProps },
      setup(props) {
        const base = useBaseComponent(props)
        return () => h('div', { class: base.ptm('root')?.class }, 'hooked')
      },
    })
    mount(Comp, {
      props: { pt },
    })

    // beforeCreate runs at the top of setup(), created after the immediate
    // watchers, mounted after the DOM mount.
    expect(calls).toEqual(['beforeCreate', 'created', 'mounted'])
  })

  it('exposes $params and the host instance facade', () => {
    let base!: UseBaseComponentReturn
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

  it('exposes $id, isUnstyled and $style (cx reads the style classes)', () => {
    const mountSurface = (mountProps = {}, mountOptions = {}) => {
      let base!: UseBaseComponentReturn
      const Comp = defineComponent({
        name: 'StyleSurfaceComp',
        props: { ...baseComponentProps },
        setup(props) {
          base = useBaseComponent(props, {
            style: {
              name: 'SurfaceStyle',
              classes: { root: 'surface-root' },
            },
          })
          return () => h('div')
        },
      })

      mount(Comp, { props: mountProps, ...mountOptions })
      return base
    }

    // $id: uid fallback; an attrs id wins (top-level `attrs` — VTU's
    // `global.attrs` does not reach the component under test)
    const plain = mountSurface()

    expect(plain.$id.value).toBe(plain.uid)
    expect(mountSurface({}, {
      attrs: { id: 'custom-id' },
    }).$id.value).toBe('custom-id')

    // isUnstyled: prop > config > undefined
    expect(plain.isUnstyled.value).toBeUndefined()
    expect(mountSurface({ unstyled: true }).isUnstyled.value).toBe(true)
    expect(mountSurface({}, {
      global: {
        config: {
          globalProperties: {
            $diatonicvue: {
              config: { unstyled: true },
            },
          },
        },
      },
    }).isUnstyled.value).toBe(true)

    // $style merges the style option; cx reads its classes (suppressed
    // when unstyled)
    expect(plain.$style.value.name).toBe('SurfaceStyle')
    expect(plain.cx('root')).toBe('surface-root')
    expect(mountSurface({ unstyled: true }).cx('root')).toBeUndefined()
  })

  it('loads core and scoped (dt) styles, unloading the scoped element on unmount', () => {
    const mockRemove = vi.fn()
    const styleOption = {
      name: 'ParityLoadStyle',
      loadCSS: vi.fn(),
      load: vi.fn(() => ({
        el: {
          value: { remove: mockRemove },
        },
      })),
      loadStyle: vi.fn(),
      getPresetTheme: vi.fn(() => ({ css: '.parity-scoped{}' })),
    }

    const Comp = defineComponent({
      name: 'LoadStyleComp',
      props: { ...baseComponentProps },
      setup(props) {
        useBaseComponent(props, { style: styleOption })
        return () => h('div')
      },
    })

    // theme:'none' keeps the theme pipeline out of the way; the core-style
    // load (immediate isUnstyled watcher) and the dt scoped-theme watcher
    // still run.
    const wrapper = mount(Comp, {
      props: {
        dt: {
          preset: { a: 1 },
        },
      },
      global: {
        config: {
          globalProperties: {
            $diatonicvue: {
              config: { theme: 'none' },
            },
          } as unknown as AppConfig['globalProperties'],
        },
      },
    })

    expect(styleOption.loadCSS).toHaveBeenCalled()
    expect(styleOption.getPresetTheme).toHaveBeenCalled()
    expect(styleOption.load).toHaveBeenCalled()

    // unmount: _removeThemeListeners + _unloadScopedThemeStyles
    wrapper.unmount()

    expect(mockRemove).toHaveBeenCalled()
  })

  describe('provide/inject chain', () => {
    const Child = {
      name: 'ChainChild',
      inject: ['$parentInstance'],
      render() {
        const p = (this as unknown as ChainChildHost).$parentInstance
        return h('span', { class: `label-${p?.$props?.label ?? 'none'}-count-${p?.count ?? 'none'}` })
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

    it('child reads the parent surface through the injected $parentInstance', () => {
      const comp = mount(ComposableParent, {
        props: { label: 'X' },
      })

      expect(comp.find('span').classes()).toEqual(['label-X-count-9'])
    })
  })

  describe('template-ref channel (instance.exposed = hostInstance)', () => {
    const mountWithRef = (Comp: Component, props: Record<string, unknown> = {}) => {
      const inner = ref(null)
      const Harness = defineComponent({
        setup() {
          return () => h(Comp, { ...props, ref: inner })
        },
      })

      mount(Harness)

      return inner
    }

    it('composable refs see props, exposed members, facade members and $ builtins', () => {
      let base!: UseBaseComponentReturn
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
      const vm = inner.value as unknown as RefChannelVm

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

    it('narrows the ref surface: script-setup bindings and Options API internals stay off', () => {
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
      const a = mountWithRef(ScriptSetupLike).value as unknown as PrivateVm

      expect(a.secret).toBeUndefined()
      expect('secret' in a).toBe(false)

      // The Options API backbone leaked these through refs; the facade
      // deliberately narrows to the public subset
      const Comp = defineComponent({
        name: 'PrivateComp',
        props: { ...baseComponentProps },
        setup(props) {
          useBaseComponent(props)

          return () => h('div')
        },
      })
      const b = mountWithRef(Comp).value as unknown as PrivateVm

      expect(b._getPT).toBeUndefined()
      expect('_getPT' in b).toBe(false)
      expect(b._hook).toBeUndefined()
      expect('_hook' in b).toBe(false)
    })
  })
})
