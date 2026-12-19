import { mount } from '@vue/test-utils'
import Checkbox from './Checkbox.vue'

describe('checkbox.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Checkbox>>

  beforeEach(() => {
    wrapper = mount(Checkbox, {
      props: {
        modelValue: false,
        binary: true,
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-checkbox.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-checkbox-icon.di.di-check').exists()).toBe(false)
  })

  it('should render checked state', async () => {
    await wrapper.setProps({ modelValue: true })

    expect(wrapper.find('.p-checkbox.p-checkbox-checked').exists()).toBe(true)
  })
})
