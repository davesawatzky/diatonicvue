import { mount } from '@vue/test-utils'
import Tree from './Tree.vue'

describe('tree.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Tree>>

  beforeEach(async () => {
    wrapper = mount(Tree, {
      props: {
        value: [
          {
            key: '0',
            label: 'Documents',
            data: 'Documents Folder',
            icon: 'di di-fw di-inbox',
            children: [],
          },
        ],
      },
      slots: {
        default: `<input data-tree-input />`,
      },
    })
  })

  it('should exists', () => {
    expect(wrapper.find('.p-tree.p-component').exists()).toBe(true)
  })

  it('triggers event', async () => {
    wrapper.trigger('keydown.space')
    expect(wrapper.emitted('keydown')).toBeTruthy()
  })

  it('stops event propagation from content', async () => {
    // If the event propagation is not stopped from content, then inputs would not work as expected
    const textInput = wrapper.find('input[data-tree-input]')

    await textInput.trigger('keydown.space')

    expect(wrapper.emitted('keydown')).toBeFalsy()
  })

  it('emits update:filterValue on filter input', async () => {
    wrapper = mount(Tree, {
      props: {
        filter: true,
      },
    })

    const searchField = wrapper.find('input.p-inputtext')
    const key = 't'

    ;(searchField.element as HTMLInputElement).value = key

    await searchField.trigger('keyup', {
      key,
    })

    expect(wrapper.emitted('filter')).toBeTruthy()
    expect(wrapper.emitted('filter')![0][0].value).toEqual(key)
  })

  it('emits filteredNodes in filter event payload', async () => {
    const nodes = [
      {
        key: '0',
        label: 'Documents',
        children: [
          { key: '0-0', label: 'Work' },
          { key: '0-1', label: 'Home' },
        ],
      },
      {
        key: '1',
        label: 'Downloads',
        children: [],
      },
    ]

    wrapper = mount(Tree, {
      props: {
        value: nodes,
        filter: true,
        filterBy: 'label',
        filterMode: 'lenient',
      },
    })

    const searchField = wrapper.find('input.p-inputtext')

    ;(searchField.element as HTMLInputElement).value = 'Work'

    await searchField.trigger('keyup', { key: 'k' })

    expect(wrapper.emitted('filter')).toBeTruthy()

    const filterEvent = wrapper.emitted('filter')![0][0]

    expect(filterEvent.filteredNodes).toBeDefined()
    expect(Array.isArray(filterEvent.filteredNodes)).toBe(true)
  })

  it('should render icon', ({ expect }) => {
    expect(wrapper.find('span.di-inbox').exists()).toBeTruthy()
    expect(wrapper.find('span.di-inbox').classes('p-tree-node-icon')).toBeTruthy()
  })

  it('should render icon slot', ({ expect }) => {
    const wrapper = mount(Tree, {
      slots: {
        nodeicon: `<i data-node-icon/>`,
      },
      props: {
        value: [
          {
            key: '0',
            label: 'Documents',
            data: 'Documents Folder',
            children: [],
          },
        ],
      },
    })

    const nodeIcon = wrapper.find('i[data-node-icon]')

    expect(nodeIcon.exists()).toBeTruthy()
  })
})
