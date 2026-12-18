import { mount } from '@vue/test-utils'
import Menubar from './Menubar.vue'

describe('menubar.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Menubar>>

  beforeEach(() => {
    wrapper = mount(Menubar, {
      global: {
        stubs: {
          'router-link': true,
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
            label: 'Quit',
            icon: 'di di-fw di-power-off',
          },
        ],
      },
      slots: {
        start: 'Start Slot',
        end: 'End Slot',
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-menubar.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-menubar-root-list').exists()).toBe(true)
    expect(wrapper.findAll('ul.p-menubar-submenu').length).toBe(2)
    expect(wrapper.findAll('ul.p-menubar-submenu')[0].findAll('li.p-menubar-item')[0].find('.p-menubar-item-label').text()).toBe('New')
    expect(wrapper.findAll('li.p-menubar-item').length).toBe(7)
    expect(wrapper.findAll('li.p-menubar-separator').length).toBe(1)
  })

  it('should slot visible', () => {
    expect(wrapper.find('.p-menubar-start').exists()).toBe(true)
    expect(wrapper.find('.p-menubar-end').exists()).toBe(true)
    expect(wrapper.find('.p-menubar-end').text()).toBe('End Slot')
  })
})
