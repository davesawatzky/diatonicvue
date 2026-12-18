import { mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import Popover from './Popover.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface PopoverVM {
  toggle: (...args: unknown[]) => unknown
}

describe('popover.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Popover>>

  beforeEach(async () => {
    wrapper = mount(Popover, {
      global: {
        plugins: [PrimeVue],
        stubs: {
          teleport: true,
        },
      },
      slots: {
        default: 'PrimeVue',
      },
    })

    await (wrapper.vm as unknown as PopoverVM).toggle({}, {})
  })

  it('should exist', () => {
    expect(wrapper.find('.p-popover.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-popover-content').exists()).toBe(true)
    expect(wrapper.find('.p-popover-content').text()).toBe('PrimeVue')
  })
})
