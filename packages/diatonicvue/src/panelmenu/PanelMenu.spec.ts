import { mount } from '@vue/test-utils'
import PanelMenu from './PanelMenu.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface PanelMenuVM {
  model: { items: unknown[] }[]
  onHeaderClick: (...args: unknown[]) => unknown
}

describe('panelMenu', () => {
  let wrapper!: ReturnType<typeof mount<typeof PanelMenu>>

  beforeEach(() => {
    wrapper = mount(PanelMenu, {
      global: {
        stubs: {
          'router-link': true,
        },
      },
      props: {
        model: [
          {
            key: '2',
            label: 'Users',
            icon: 'di di-fw di-user',
            items: [
              {
                key: '2_0',
                label: 'New',
                icon: 'di di-fw di-user-plus',
              },
              {
                key: '2_1',
                label: 'Delete',
                icon: 'di di-fw di-user-minus',
              },
              {
                key: '2_2',
                label: 'Search',
                icon: 'di di-fw di-users',
                items: [
                  {
                    key: '2_2_0',
                    label: 'Filter',
                    icon: 'di di-fw di-filter',
                    items: [
                      {
                        key: '2_2_0_0',
                        label: 'Print',
                        icon: 'di di-fw di-print',
                      },
                    ],
                  },
                  {
                    key: '2_2_1',
                    icon: 'di di-fw di-bars',
                    label: 'List',
                  },
                ],
              },
            ],
          },
        ],
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-panelmenu.p-component').exists()).toBe(true)
    expect(wrapper.findAll('.p-panelmenu-item').length).toBe(6)
    expect(wrapper.findAll('.p-panelmenu-item-content').length).toBe(6)
    expect(wrapper.findAll('.p-panelmenu-submenu').length).toBe(3)
  })

  it('should update expandedKeys', async () => {
    await wrapper.setProps({
      expandedKeys: { 2: true },
    })

    await (wrapper.vm as unknown as PanelMenuVM).onHeaderClick({}, (wrapper.vm as unknown as PanelMenuVM).model[0].items[2])

    expect(wrapper.emitted('update:expandedKeys')![0]).toEqual([
      { '2': true, '2_2': true },
    ])
  })
})
