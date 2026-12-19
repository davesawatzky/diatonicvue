import type { UseBaseEditableHolderReturn } from '@diatonicvue/core/usebaseeditableholder'
import type { UseBaseInputReturn } from '@diatonicvue/core/usebaseinput'
import type { GlobalMountOptions } from '@vue/test-utils'
import type { AppConfig } from 'vue'
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps, useBaseEditableHolder } from '@diatonicvue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@diatonicvue/core/usebaseinput'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'

/**
 * Pure-composable contract spec for `useBaseEditableHolder()` and
 * `useBaseInput()` — the Composition API equivalents of the retired Options
 * API `BaseEditableHolder`/`BaseInput` mixins. (Replaces the former
 * side-by-side parity spec; the legacy mounts are gone with the bases, so
 * every test now pins the composable contract directly.)
 *
 * Coverage: the editable-holder value lifecycle (`d_value` initialization,
 * `$filled`, `writeValue` controlled/uncontrolled emits, `$pcForm`
 * registration + `formField`) and the input computeds (`$variant`,
 * `$fluid`).
 */

describe('useBaseEditableHolder', () => {
  const mountHolder = (mountProps = {}, globalConfig?: GlobalMountOptions) => {
    let base!: UseBaseEditableHolderReturn
    const Comp = defineComponent({
      name: 'HolderComp',
      props: {
        ...baseComponentProps,
        ...baseEditableHolderProps,
      },
      setup(props) {
        base = useBaseEditableHolder(props)
        return () => h('div')
      },
    })

    const wrapper = mount(Comp, {
      props: mountProps,
      ...(globalConfig
        ? { global: globalConfig }
        : {}),
    })
    return { base, wrapper }
  }

  describe('d_value initialization', () => {
    it('initializes from defaultValue when provided', () => {
      const { base } = mountHolder({ defaultValue: 'from-default', modelValue: 'from-model' })

      expect(base.d_value.value).toBe('from-default')
    })

    it('initializes from modelValue when defaultValue is undefined', () => {
      const { base } = mountHolder({ modelValue: 'from-model' })

      expect(base.d_value.value).toBe('from-model')
    })
  })

  describe('$filled computed', () => {
    it('is true when d_value is not empty', () => {
      const { base } = mountHolder({ modelValue: 'filled' })

      expect(base.$filled.value).toBe(true)
    })

    it('is false when d_value is empty', () => {
      const { base } = mountHolder({ modelValue: '' })

      expect(base.$filled.value).toBe(false)
    })
  })

  describe('controlled computed', () => {
    // Real templates bind kebab-case (`:default-value`, `:model-value`), so the
    // vnode prop keys stay kebab-case while resolved props are camelCase.
    // `$inProps` must normalize the casing, otherwise a kebab-bound
    // `defaultValue` is invisible and the component is misdetected as
    // controlled (writeValue then clobbers d_value for uncontrolled holders).
    it('is false when defaultValue is bound kebab-case (template style)', () => {
      const { base } = mountHolder({ 'default-value': 'initial' })

      expect(base.controlled.value).toBe(false)
    })

    it('is true when modelValue is bound kebab-case', () => {
      const { base } = mountHolder({ 'model-value': 'initial' })

      expect(base.controlled.value).toBe(true)
    })

    it('is true when neither modelValue nor defaultValue is passed', () => {
      const { base } = mountHolder({})

      expect(base.controlled.value).toBe(true)
    })
  })

  describe('writeValue method', () => {
    it('emits update:modelValue and value-change in controlled mode', async () => {
      const { base, wrapper } = mountHolder({ modelValue: 'initial' })

      base.writeValue('updated')

      await nextTick()

      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      expect(wrapper.emitted('update:modelValue')![0]).toEqual(['updated'])
      expect(wrapper.emitted('value-change')).toBeTruthy()
      expect(wrapper.emitted('value-change')![0]).toEqual(['updated'])
    })

    it('only emits value-change in uncontrolled mode', async () => {
      const { base, wrapper } = mountHolder({ defaultValue: 'initial' })

      base.writeValue('updated')

      await nextTick()

      expect(wrapper.emitted('update:modelValue')).toBeFalsy()
      expect(wrapper.emitted('value-change')).toBeTruthy()
      expect(wrapper.emitted('value-change')![0]).toEqual(['updated'])
    })
  })

  describe('form integration', () => {
    it('registers with $pcForm and sets formField', () => {
      const mockRegister = vi.fn().mockReturnValue({
        onChange: vi.fn(),
        onBlur: vi.fn(),
      })
      const mockPcForm = {
        register: mockRegister,
        getFieldState: vi.fn(),
      }

      const { base } = mountHolder({ name: 'parity-field' }, {
        provide: { $pcForm: mockPcForm },
      })

      // Both the $formName and the $formControl immediate watchers register.
      expect(mockRegister).toHaveBeenCalledTimes(2)
      expect(mockRegister).toHaveBeenCalledWith('parity-field', undefined)
      // formField carries the registered field handle.
      expect(typeof base.formField.value.onChange).toBe('function')
      expect(typeof base.formField.value.onBlur).toBe('function')
    })
  })
})

describe('useBaseInput', () => {
  const mountInput = (mountProps = {}, globalConfig?: GlobalMountOptions) => {
    let base!: UseBaseInputReturn
    const Comp = defineComponent({
      name: 'InputComp',
      props: {
        ...baseComponentProps,
        ...baseEditableHolderProps,
        ...baseInputProps,
      },
      setup(props) {
        base = useBaseInput(props)
        return () => h('div')
      },
    })

    mount(Comp, {
      props: mountProps,
      ...(globalConfig
        ? { global: globalConfig }
        : {}),
    })
    return base
  }

  describe('$variant computed', () => {
    it('uses props.variant when provided', () => {
      const base = mountInput({ variant: 'filled' })

      expect(base.$variant.value).toBe('filled')
    })

    it('falls back to config.inputStyle/inputVariant when variant is not provided', () => {
      const base = mountInput({}, {
        config: {
          globalProperties: {
            $diatonicvue: {
              config: { inputStyle: 'outlined' },
            },
          } as unknown as AppConfig['globalProperties'],
        },
      })

      expect(base.$variant.value).toBe('outlined')
    })
  })

  describe('$fluid computed', () => {
    it('uses props.fluid when provided', () => {
      const base = mountInput({ fluid: true })

      expect(base.$fluid.value).toBe(true)
    })

    it('falls back to $pcFluid injection when fluid is not provided', () => {
      const base = mountInput({}, {
        provide: { $pcFluid: {} },
      })

      expect(base.$fluid.value).toBe(true)
    })
  })
})
