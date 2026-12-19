import { mount } from '@vue/test-utils'
import SplitterPanel from '../splitterpanel/SplitterPanel.vue'
import Splitter from './Splitter.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface SplitterVM {
  onGutterMouseDown: (...args: unknown[]) => unknown
}

describe('splitter.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Splitter>>

  beforeEach(() => {
    wrapper = mount(Splitter, {
      global: {
        components: {
          SplitterPanel,
        },
      },
      slots: {
        default: `
                    <SplitterPanel class="flex align-items-center justify-content-center">
                        Panel 1
                    </SplitterPanel>
                    <SplitterPanel class="flex align-items-center justify-content-center">
                        Panel 2
                    </SplitterPanel>
                `,
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-splitter.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-splitter').classes()).toContain('p-splitter-horizontal')
    expect(wrapper.findAll('.p-splitterpanel').length).toBe(2)
    expect(wrapper.find('.p-splitter-gutter-handle').exists()).toBe(true)
  })

  it('should mousedown', async () => {
    const gutter = wrapper.find('.p-splitter-gutter-handle').element
    const siblings = wrapper.findAll('.p-splitterpanel')

    await (wrapper.vm as unknown as SplitterVM).onGutterMouseDown({
      currentTarget: { gutter, previousElementSibling: siblings[0].element, nextElementSibling: siblings[1].element },
      pageX: 123,
    }, 0)

    expect(wrapper.find('.p-splitter').classes()).toContain('p-splitter-horizontal')
  })
})
