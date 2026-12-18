import { mount } from '@vue/test-utils'
import Password from './Password.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface PasswordVM {
  onFocus: (...args: unknown[]) => unknown
  onInput: (...args: unknown[]) => unknown
  onKeyUp: (...args: unknown[]) => unknown
  onMaskToggle: (...args: unknown[]) => unknown
}

describe('password.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Password>>
  const event = {
    target: { value: 'P' },
  }

  beforeEach(async () => {
    wrapper = mount(Password, {
      global: {
        stubs: {
          teleport: true,
        },
      },
      props: {
        modelValue: null,
      },
    })

    await (wrapper.vm as unknown as PasswordVM).onFocus()
  })

  it('should exist', () => {
    expect(wrapper.find('.p-password.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-password-overlay').exists()).toBe(true)
  })

  it('should update modelValue', async () => {
    await (wrapper.vm as unknown as PasswordVM).onInput(event)

    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['P'])
  })

  it('should meter update', async () => {
    expect(wrapper.find('.p-password-content [data-pc-section="metertext"]').text()).toBe('Enter a password')

    await (wrapper.vm as unknown as PasswordVM).onKeyUp(event)

    expect(wrapper.find('.p-password-content [data-pc-section="metertext"]').text()).toBe('Weak')

    expect(wrapper.find('.p-password-meter-label').classes()).toContain('p-password-meter-weak')
  })

  it('should toggle mask', async () => {
    await wrapper.setProps({ toggleMask: true })

    expect(wrapper.find('.p-password-toggle-mask-icon.p-password-unmask-icon').exists()).toBe(true)
    expect(wrapper.find('.p-password-toggle-mask-icon.p-password-mask-icon').exists()).toBe(false)

    await (wrapper.vm as unknown as PasswordVM).onMaskToggle()

    expect(wrapper.find('.p-password-toggle-mask-icon.p-password-unmask-icon').exists()).toBe(false)
    expect(wrapper.find('.p-password-toggle-mask-icon.p-password-mask-icon').exists()).toBe(true)
  })
})
