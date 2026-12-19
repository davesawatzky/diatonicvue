import { mount } from '@vue/test-utils'
import ToggleSwitch from './ToggleSwitch.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface ToggleSwitchVM {
  checked: unknown
  onChange: (...args: unknown[]) => unknown
}

describe('toggleSwitch.vue', () => {
  it('should exist', async () => {
    const wrapper = mount(ToggleSwitch)

    expect(wrapper.find('.p-toggleswitch.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-toggleswitch-slider').exists()).toBe(true)

    await (wrapper.vm as unknown as ToggleSwitchVM).onChange({})

    expect(wrapper.emitted('update:modelValue')![0]).toEqual([true])

    await wrapper.setProps({ modelValue: true })
    //
    expect((wrapper.vm as unknown as ToggleSwitchVM).checked).toBe(true)
    expect(wrapper.find('.p-toggleswitch').classes()).toContain('p-toggleswitch-checked')
  })
})
