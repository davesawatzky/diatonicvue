import { mount } from '@vue/test-utils'
import SpeedDial from './SpeedDial.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface SpeedDialVM {
  onClick: (...args: unknown[]) => unknown
}

describe('speedDial.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof SpeedDial>>

  beforeEach(() => {
    wrapper = mount(SpeedDial, {
      props: {
        model: [
          {
            label: 'Add',
            icon: 'di di-pencil',
          },
          {
            label: 'Update',
            icon: 'di di-refresh',
          },
          {
            label: 'Delete',
            icon: 'di di-trash',
          },
          {
            label: 'Upload',
            icon: 'di di-upload',
            command: () => {
              window.location.hash = '/fileupload'
            },
          },
          {
            label: 'Vue Website',
            icon: 'di di-external-link',
            command: () => {
              window.location.href = 'https://vuejs.org/'
            },
          },
        ],
        direction: 'down',
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-speeddial.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-speeddial').classes()).toContain('p-speeddial-direction-down')
    expect(wrapper.findAll('li.p-speeddial-item').length).toEqual(5)
  })

  it('should show the list', async () => {
    await (wrapper.vm as unknown as SpeedDialVM).onClick({})

    expect(wrapper.emitted('click')![0]).toEqual([{}])
    expect(wrapper.emitted('show')![0]).toEqual([])
    expect(wrapper.find('.p-speeddial').classes()).toContain('p-speeddial-open')
    expect(wrapper.findAll('li.p-speeddial-item')[0].attributes().style).toBe('transition-delay: 0ms;')
  })

  it('should hide the list', async () => {
    await wrapper.setProps({ visible: true })

    await (wrapper.vm as unknown as SpeedDialVM).onClick({})

    expect(wrapper.find('.p-speeddial').classes()).not.toContain('p-speeddial-open')
    expect(wrapper.findAll('li.p-speeddial-item')[wrapper.findAll('li.p-speeddial-item').length - 1].attributes().style).toBe('transition-delay: 0ms;')
  })

  it('should have radius and type', async () => {
    await wrapper.setProps({ radius: 80, direction: 'left', type: 'semi-circle' })

    expect(wrapper.find('.p-speeddial').classes()).toContain('p-speeddial-semi-circle')
    expect(wrapper.find('.p-speeddial').classes()).toContain('p-speeddial-direction-left')
  })

  it('should transition delay', async () => {
    await wrapper.setProps({ transitionDelay: 80 })

    expect(wrapper.findAll('li.p-speeddial-item')[wrapper.findAll('li.p-speeddial-item').length - 2].attributes().style).toBe('transition-delay: 80ms;')
  })

  it('should have hide icon', async () => {
    await wrapper.setProps({ showIcon: 'di di-bars', hideIcon: 'di di-times' })

    const button = wrapper.find('.p-speeddial-button')

    expect(button.find('span').classes()).toContain('di-bars')

    expect(button.find('span').classes()).not.toContain('di-times')
  })

  it('should have mask', async () => {
    await wrapper.setProps({ mask: true })
    await (wrapper.vm as unknown as SpeedDialVM).onClick({})

    expect(wrapper.find('.p-speeddial-mask').exists()).toBe(true)
  })
})
