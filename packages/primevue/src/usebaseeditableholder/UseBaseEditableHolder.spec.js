import BaseEditableHolder from '@primevue/core/baseeditableholder'
import BaseInput from '@primevue/core/baseinput'
import { baseComponentProps } from '@primevue/core/usebase'
import { baseEditableHolderProps, useBaseEditableHolder } from '@primevue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@primevue/core/usebaseinput'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'

describe('useBaseEditableHolder', () => {
  describe('d_value initialization', () => {
    it('initializes from defaultValue when provided', () => {
      const LegacyComponent = defineComponent({
        extends: BaseEditableHolder,
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        template: '<div>{{ d_value }}</div>',
      })

      const ComposableComponent = defineComponent({
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        setup(props) {
          const base = useBaseEditableHolder(props)
          return () => h('div', base.d_value.value)
        },
        template: '<div>{{ d_value }}</div>',
      })

      const legacyWrapper = mount(LegacyComponent, {
        props: { defaultValue: 'legacy', modelValue: 'model' },
      })
      const composableWrapper = mount(ComposableComponent, {
        props: { defaultValue: 'composable', modelValue: 'model' },
      })

      expect(legacyWrapper.text()).toBe('legacy')
      expect(composableWrapper.text()).toBe('composable')
    })

    it('initializes from modelValue when defaultValue is undefined', () => {
      const LegacyComponent = defineComponent({
        extends: BaseEditableHolder,
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        template: '<div>{{ d_value }}</div>',
      })

      const ComposableComponent = defineComponent({
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        setup(props) {
          const base = useBaseEditableHolder(props)
          return () => h('div', base.d_value.value)
        },
      })

      const legacyWrapper = mount(LegacyComponent, {
        props: { modelValue: 'from-model' },
      })
      const composableWrapper = mount(ComposableComponent, {
        props: { modelValue: 'from-model' },
      })

      expect(legacyWrapper.text()).toBe('from-model')
      expect(composableWrapper.text()).toBe('from-model')
    })
  })

  describe('$filled computed', () => {
    it('returns true when d_value is not empty', () => {
      const LegacyComponent = defineComponent({
        extends: BaseEditableHolder,
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        template: '<div>{{ $filled }}</div>',
      })

      const ComposableComponent = defineComponent({
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        setup(props) {
          const base = useBaseEditableHolder(props)
          return () => h('div', String(base.$filled.value))
        },
      })

      const legacyWrapper = mount(LegacyComponent, {
        props: { modelValue: 'filled' },
      })
      const composableWrapper = mount(ComposableComponent, {
        props: { modelValue: 'filled' },
      })

      expect(legacyWrapper.text()).toBe('true')
      expect(composableWrapper.text()).toBe('true')
    })

    it('returns false when d_value is empty', () => {
      const LegacyComponent = defineComponent({
        extends: BaseEditableHolder,
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        template: '<div>{{ $filled }}</div>',
      })

      const ComposableComponent = defineComponent({
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        setup(props) {
          const base = useBaseEditableHolder(props)
          return () => h('div', String(base.$filled.value))
        },
      })

      const legacyWrapper = mount(LegacyComponent, {
        props: { modelValue: '' },
      })
      const composableWrapper = mount(ComposableComponent, {
        props: { modelValue: '' },
      })

      expect(legacyWrapper.text()).toBe('false')
      expect(composableWrapper.text()).toBe('false')
    })
  })

  describe('writeValue method', () => {
    it('emits update:modelValue and value-change in controlled mode', async () => {
      const LegacyComponent = defineComponent({
        extends: BaseEditableHolder,
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        template: '<div></div>',
      })

      const ComposableComponent = defineComponent({
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        setup(props) {
          const base = useBaseEditableHolder(props)
          return { writeValue: base.writeValue }
        },
        template: '<div></div>',
      })

      const legacyWrapper = mount(LegacyComponent, {
        props: { modelValue: 'initial' },
      })
      const composableWrapper = mount(ComposableComponent, {
        props: { modelValue: 'initial' },
      })

      legacyWrapper.vm.writeValue('updated')
      composableWrapper.vm.writeValue('updated')

      await nextTick()

      expect(legacyWrapper.emitted('update:modelValue')).toBeTruthy()
      expect(legacyWrapper.emitted('update:modelValue')[0]).toEqual(['updated'])
      expect(legacyWrapper.emitted('value-change')).toBeTruthy()
      expect(legacyWrapper.emitted('value-change')[0]).toEqual(['updated'])

      expect(composableWrapper.emitted('update:modelValue')).toBeTruthy()
      expect(composableWrapper.emitted('update:modelValue')[0]).toEqual(['updated'])
      expect(composableWrapper.emitted('value-change')).toBeTruthy()
      expect(composableWrapper.emitted('value-change')[0]).toEqual(['updated'])
    })

    it('only emits value-change in uncontrolled mode', async () => {
      const LegacyComponent = defineComponent({
        extends: BaseEditableHolder,
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        template: '<div></div>',
      })

      const ComposableComponent = defineComponent({
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        setup(props) {
          const base = useBaseEditableHolder(props)
          return { writeValue: base.writeValue }
        },
        template: '<div></div>',
      })

      // Uncontrolled mode: defaultValue passed but not modelValue
      const legacyWrapper = mount(LegacyComponent, {
        props: { defaultValue: 'initial' },
      })
      const composableWrapper = mount(ComposableComponent, {
        props: { defaultValue: 'initial' },
      })

      legacyWrapper.vm.writeValue('updated')
      composableWrapper.vm.writeValue('updated')

      await nextTick()

      expect(legacyWrapper.emitted('update:modelValue')).toBeFalsy()
      expect(legacyWrapper.emitted('value-change')).toBeTruthy()
      expect(legacyWrapper.emitted('value-change')[0]).toEqual(['updated'])

      expect(composableWrapper.emitted('update:modelValue')).toBeFalsy()
      expect(composableWrapper.emitted('value-change')).toBeTruthy()
      expect(composableWrapper.emitted('value-change')[0]).toEqual(['updated'])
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

      const LegacyComponent = defineComponent({
        extends: BaseEditableHolder,
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        template: '<div></div>',
      })

      const ComposableComponent = defineComponent({
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
        },
        setup(props) {
          const base = useBaseEditableHolder(props)
          return { formField: base.formField }
        },
        template: '<div></div>',
      })

      const _legacyWrapper = mount(LegacyComponent, {
        props: { name: 'legacy-field' },
        global: {
          provide: { $pcForm: mockPcForm },
        },
      })

      const _composableWrapper = mount(ComposableComponent, {
        props: { name: 'composable-field' },
        global: {
          provide: { $pcForm: mockPcForm },
        },
      })

      expect(mockRegister).toHaveBeenCalledTimes(4) // Both components × both $formName and $formControl watchers
      expect(mockRegister).toHaveBeenCalledWith('legacy-field', undefined)
      expect(mockRegister).toHaveBeenCalledWith('composable-field', undefined)
    })
  })
})

describe('useBaseInput', () => {
  describe('$variant computed', () => {
    it('uses props.variant when provided', () => {
      const LegacyComponent = defineComponent({
        extends: BaseInput,
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
          ...baseInputProps,
        },
        template: '<div>{{ $variant }}</div>',
      })

      const ComposableComponent = defineComponent({
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
          ...baseInputProps,
        },
        setup(props) {
          const base = useBaseInput(props)
          return () => h('div', base.$variant.value)
        },
      })

      const legacyWrapper = mount(LegacyComponent, {
        props: { variant: 'filled' },
      })
      const composableWrapper = mount(ComposableComponent, {
        props: { variant: 'filled' },
      })

      expect(legacyWrapper.text()).toBe('filled')
      expect(composableWrapper.text()).toBe('filled')
    })

    it('falls back to config.inputStyle/inputVariant when variant is not provided', () => {
      // Note: Testing config fallback in Options API components requires full PrimeVue setup.
      // This test focuses on verifying the composable reads from $primevueConfig correctly.
      const ComposableComponent = defineComponent({
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
          ...baseInputProps,
        },
        setup(props) {
          const base = useBaseInput(props)
          return () => h('div', base.$variant.value)
        },
      })

      const composableWrapper = mount(ComposableComponent, {
        global: {
          config: {
            globalProperties: {
              $primevue: {
                config: { inputStyle: 'outlined' },
              },
            },
          },
        },
      })

      expect(composableWrapper.text()).toBe('outlined')
    })
  })

  describe('$fluid computed', () => {
    it('uses props.fluid when provided', () => {
      const LegacyComponent = defineComponent({
        extends: BaseInput,
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
          ...baseInputProps,
        },
        template: '<div>{{ $fluid }}</div>',
      })

      const ComposableComponent = defineComponent({
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
          ...baseInputProps,
        },
        setup(props) {
          const base = useBaseInput(props)
          return () => h('div', String(base.$fluid.value))
        },
      })

      const legacyWrapper = mount(LegacyComponent, {
        props: { fluid: true },
      })
      const composableWrapper = mount(ComposableComponent, {
        props: { fluid: true },
      })

      expect(legacyWrapper.text()).toBe('true')
      expect(composableWrapper.text()).toBe('true')
    })

    it('falls back to $pcFluid injection when fluid is not provided', () => {
      const LegacyComponent = defineComponent({
        extends: BaseInput,
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
          ...baseInputProps,
        },
        template: '<div>{{ $fluid }}</div>',
      })

      const ComposableComponent = defineComponent({
        props: {
          ...baseComponentProps,
          ...baseEditableHolderProps,
          ...baseInputProps,
        },
        setup(props) {
          const base = useBaseInput(props)
          return () => h('div', String(base.$fluid.value))
        },
      })

      const legacyWrapper = mount(LegacyComponent, {
        global: {
          provide: { $pcFluid: {} },
        },
      })

      const composableWrapper = mount(ComposableComponent, {
        global: {
          provide: { $pcFluid: {} },
        },
      })

      expect(legacyWrapper.text()).toBe('true')
      expect(composableWrapper.text()).toBe('true')
    })
  })
})
