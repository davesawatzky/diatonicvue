import { mount } from '@vue/test-utils'
import InputMask from './InputMask.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface InputMaskVM {
  onInput: (...args: unknown[]) => unknown
  onKeyDown: (...args: unknown[]) => unknown
}

describe('inputMask.vue', () => {
  it('should exist', async () => {
    const wrapper = mount(InputMask, {
      props: {
        modelValue: null,
        mask: '99-999999',
        placeholder: '99-999999',
      },
    })

    expect(wrapper.find('.p-inputmask.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-inputmask.p-component').attributes().placeholder).toBe('99-999999')

    const event = {
      target: { value: '1' },
    }

    await (wrapper.vm as unknown as InputMaskVM).onInput(event)

    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['1'])
  })

  it('keydown event', async () => {
    const wrapper = mount(InputMask, {
      props: {
        modelValue: null,
        mask: '99/99/9999',
      },
    })

    const event = {
      target: { value: '1' },
    }

    await (wrapper.vm as unknown as InputMaskVM).onKeyDown(event)

    expect(wrapper.emitted('keydown')![0]).toEqual([event])
  })
})
