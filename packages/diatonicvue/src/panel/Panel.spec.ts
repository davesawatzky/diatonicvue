import { mount } from '@vue/test-utils'
import Panel from './Panel.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface PanelVM {
  toggle: (...args: unknown[]) => unknown
}

describe('panel.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Panel>>

  beforeEach(() => {
    wrapper = mount(Panel, {
      props: {
        header: 'DiatonicVue',
      },
      slots: {
        default: '<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt</p>',
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-panel.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-panel-content').text()).toBe('Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt')
    expect(wrapper.find('.p-panel-title').text()).toBe('DiatonicVue')
  })

  it('should be toggleable', async () => {
    await wrapper.setProps({ toggleable: true })

    expect(wrapper.find('.p-panel.p-component').classes()).toContain('p-panel-toggleable')

    await (wrapper.vm as unknown as PanelVM).toggle({})

    expect(wrapper.emitted('toggle')![0]).toEqual([
      { originalEvent: {}, value: true },
    ])
  })
})
