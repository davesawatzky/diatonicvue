import { mount } from '@vue/test-utils'
import DiatonicVue from 'diatonicvue/config'
import ContextMenu from './ContextMenu.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface ContextMenuVM {
  hide: (...args: unknown[]) => unknown
  show: (...args: unknown[]) => unknown
}

describe('contextMenu.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof ContextMenu>>

  beforeEach(() => {
    wrapper = mount(ContextMenu, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          'router-link': true,
          'teleport': true,
        },
      },
      props: {
        model: [
          {
            label: 'File',
            icon: 'di di-fw di-file',
            items: [
              {
                label: 'New',
                icon: 'di di-fw di-plus',
                items: [
                  {
                    label: 'Bookmark',
                    icon: 'di di-fw di-bookmark',
                  },
                  {
                    label: 'Video',
                    icon: 'di di-fw di-video',
                  },
                ],
              },
              {
                label: 'Delete',
                icon: 'di di-fw di-trash',
              },
              {
                separator: true,
              },
              {
                label: 'Export',
                icon: 'di di-fw di-external-link',
              },
            ],
          },
          {
            label: 'Edit',
            icon: 'di di-fw di-pencil',
            items: [
              {
                label: 'Left',
                icon: 'di di-fw di-align-left',
              },
              {
                label: 'Right',
                icon: 'di di-fw di-align-right',
              },
              {
                label: 'Center',
                icon: 'di di-fw di-align-center',
              },
              {
                label: 'Justify',
                icon: 'di di-fw di-align-justify',
              },
            ],
          },
          {
            label: 'Users',
            icon: 'di di-fw di-user',
            items: [
              {
                label: 'New',
                icon: 'di di-fw di-user-plus',
              },
              {
                label: 'Delete',
                icon: 'di di-fw di-user-minus',
              },
              {
                label: 'Search',
                icon: 'di di-fw di-users',
                items: [
                  {
                    label: 'Filter',
                    icon: 'di di-fw di-filter',
                    items: [
                      {
                        label: 'Print',
                        icon: 'di di-fw di-print',
                      },
                    ],
                  },
                  {
                    icon: 'di di-fw di-bars',
                    label: 'List',
                  },
                ],
              },
            ],
          },
          {
            label: 'Events',
            icon: 'di di-fw di-calendar',
            items: [
              {
                label: 'Edit',
                icon: 'di di-fw di-pencil',
                items: [
                  {
                    label: 'Save',
                    icon: 'di di-fw di-calendar-plus',
                  },
                  {
                    label: 'Delete',
                    icon: 'di di-fw di-calendar-minus',
                  },
                ],
              },
              {
                label: 'Archive',
                icon: 'di di-fw di-calendar-times',
                items: [
                  {
                    label: 'Remove',
                    icon: 'di di-fw di-calendar-minus',
                  },
                ],
              },
            ],
          },
          {
            separator: true,
          },
          {
            label: 'Quit',
            icon: 'di di-fw di-power-off',
          },
        ],
      },
    })
  })

  it('should exist', async () => {
    const event = {
      pageX: 100,
      pageY: 120,
      preventDefault: () => {},
      stopPropagation: () => {},
    }
    // Spied through the exposed surface: VTU reads `exposed` before
    // setupState, and this is the surface production template refs see.
    const show = vi.spyOn(wrapper.vm.$.exposed as Record<string, (...args: unknown[]) => unknown>, 'show')

    ;(wrapper.vm as unknown as ContextMenuVM).show(event)
    await wrapper.setData({ visible: true })

    expect(show).toHaveBeenCalled()
    expect(wrapper.find('.p-contextmenu.p-component').exists()).toBe(true)
    expect(wrapper.findAll('.p-contextmenu-item').length).toBe(5)
    expect(wrapper.findAll('.p-contextmenu-item-label')[0].text()).toBe('File')
  })

  it('should hide menu', async () => {
    // Spied through the exposed surface — see the note in the test above.
    const hide = vi.spyOn(wrapper.vm.$.exposed as Record<string, (...args: unknown[]) => unknown>, 'hide')

    await wrapper.setData({ visible: true })

    ;(wrapper.vm as unknown as ContextMenuVM).hide()
    await wrapper.setData({ visible: false })

    expect(hide).toHaveBeenCalled()
    expect(wrapper.find('.p-contextmenu.p-component').exists()).toBe(false)
  })
})
