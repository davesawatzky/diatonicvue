import { mount } from '@vue/test-utils'
import InputText from 'diatonicvue/inputtext'
import Inplace from './Inplace.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface InplaceVM {
  close: (...args: unknown[]) => unknown
  open: (...args: unknown[]) => unknown
}

describe('inplace.vue', () => {
  it('should exist', () => {
    const wrapper = mount(Inplace)

    expect(wrapper.find('.p-inplace.p-component').exists()).toBe(true)
  })

  it('should slots display', () => {
    const wrapper = mount(Inplace, {
      global: {
        components: {
          InputText,
        },
      },
      slots: {
        display: `
                    <span class="di di-search" style="vertical-align: middle"></span>
                    <span style="margin-left:.5rem; vertical-align: middle">View Picture</span>
                `,
        content: `<img src="/images/nature/nature1.jpg" />`,
      },
    })

    expect(wrapper.find('.p-inplace-display').exists()).toBe(true)

    ;(wrapper.vm as unknown as InplaceVM).open({})

    expect(wrapper.emitted('update:active')![0]).toEqual([true])

    ;(wrapper.vm as unknown as InplaceVM).close({})

    expect(wrapper.emitted('update:active')![1]).toEqual([false])
  })
})
