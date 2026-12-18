import { mount } from '@vue/test-utils'
import SelectButton from './SelectButton.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface SelectButtonVM {
  onOptionSelect: (...args: unknown[]) => unknown
  options: unknown[]
}

describe('selectButton.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof SelectButton>>

  beforeEach(() => {
    wrapper = mount(SelectButton, {
      props: {
        modelValue: null,
        options: ['Off', 'On'],
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-selectbutton.p-component').exists()).toBe(true)
    expect(wrapper.findAll('.p-togglebutton.p-component').length).toBe(2)
  })

  it('should option select', async () => {
    await (wrapper.vm as unknown as SelectButtonVM).onOptionSelect({}, (wrapper.vm as unknown as SelectButtonVM).options[0])

    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['Off'])

    await wrapper.setProps({ modelValue: (wrapper.vm as unknown as SelectButtonVM).options[0] })

    expect(wrapper.findAll('.p-togglebutton.p-component')[0].classes()).toContain('p-togglebutton-checked')
  })
})

describe('multiple select', () => {
  let wrapper!: ReturnType<typeof mount<typeof SelectButton>>

  beforeEach(() => {
    wrapper = mount(SelectButton, {
      props: {
        modelValue: null,
        options: [
          { name: 'Option 1', value: 1 },
          { name: 'Option 2', value: 2 },
          { name: 'Option 3', value: 3 },
        ],
        optionLabel: 'name',
        multiple: true,
      },
    })
  })

  it('should select', async () => {
    await wrapper.setProps({ modelValue: (wrapper.vm as unknown as SelectButtonVM).options })

    expect(wrapper.findAll('.p-togglebutton-checked').length).toBe(3)
  })
})
