import { mount } from '@vue/test-utils'
import Fieldset from './Fieldset.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface FieldsetVM {
  toggle: (...args: unknown[]) => unknown
}

describe('fieldset.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Fieldset>>

  beforeEach(() => {
    wrapper = mount(Fieldset, {
      props: {
        legend: 'Header',
        toggleable: true,
        collapsed: true,
      },
      slots: {
        default: `<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit</p>`,
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-fieldset.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-fieldset-legend').exists()).toBe(true)
    expect(wrapper.find('.p-fieldset-toggle-button').exists()).toBe(true)
    expect(wrapper.find('.p-fieldset-content-container').exists()).toBe(true)
  })

  it('toggleable check', async () => {
    await wrapper.setProps({ collapsed: false })
    ;(wrapper.vm as unknown as FieldsetVM).toggle({})
    expect(wrapper.emitted('update:collapsed')![0]).toEqual([true])
  })
})
