import { mount } from '@vue/test-utils'
import DiatonicVue from 'diatonicvue/config'
import ScrollTop from './ScrollTop.vue'

describe('scrollTop.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof ScrollTop>>

  beforeEach(() => {
    wrapper = mount(ScrollTop, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          transition: false,
        },
      },
    })
  })

  it('should exist', async () => {
    await wrapper.setData({ visible: true })

    expect(wrapper.find('.p-scrolltop.p-component').exists()).toBe(true)
  })
})
