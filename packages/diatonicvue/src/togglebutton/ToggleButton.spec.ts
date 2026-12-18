import { mount } from '@vue/test-utils'
import ToggleButton from './ToggleButton.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface ToggleButtonVM {
  onChange: (...args: unknown[]) => unknown
}

describe('toggleButton', () => {
  let wrapper!: ReturnType<typeof mount<typeof ToggleButton>>

  beforeEach(() => {
    wrapper = mount(ToggleButton, {
      props: {
        modelValue: false,
        onIcon: 'di di-check',
        offIcon: 'di di-times',
      },
    })
  })

  it('is ToggleButton exist', () => {
    expect(wrapper.find('.p-togglebutton.p-component').exists()).toBe(true)
    expect(wrapper.find('span.di-times.p-togglebutton-icon').exists()).toBe(true)
  })

  it('should have onIcon', async () => {
    await wrapper.setProps({ modelValue: true })

    expect(wrapper.find('span.di-check').exists()).toBe(true)
  })

  it('should change works', async () => {
    await (wrapper.vm as unknown as ToggleButtonVM).onChange({})

    expect(wrapper.emitted('update:modelValue')![0]).toEqual([true])

    await wrapper.setProps({ modelValue: true })
    await (wrapper.vm as unknown as ToggleButtonVM).onChange({})

    expect(wrapper.emitted('update:modelValue')![1]).toEqual([false])
  })

  it('should be customized', async () => {
    await wrapper.setProps({
      modelValue: true,
      onLabel: 'I confirm',
      offLabel: 'I reject',
      style: 'width: 10em',
    })

    expect(wrapper.find('.p-togglebutton-label').text()).toBe('I confirm')
    expect(wrapper.attributes().style).toContain('width: 10em')

    await wrapper.setProps({ modelValue: false })

    expect(wrapper.find('.p-togglebutton-label').text()).toBe('I reject')
  })
})
