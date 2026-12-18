import { RouterLinkStub, shallowMount } from '@vue/test-utils'
import { beforeEach, expect } from 'vitest'
import BreadcrumbItem from './BreadcrumbItem.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface BreadcrumbItemVM {
  disabled: (...args: unknown[]) => unknown
  item: Record<string, (...args: unknown[]) => unknown>
  label: (...args: unknown[]) => unknown
  onClick: (...args: unknown[]) => unknown
  visible: (...args: unknown[]) => unknown
}

let wrapper!: ReturnType<typeof shallowMount<typeof BreadcrumbItem>>

beforeEach(() => {
  wrapper = shallowMount(BreadcrumbItem, {
    global: {
      mocks: {
        $router: {
          currentRoute: {
            path: vi.fn(),
          },
          navigate: () => true,
        },
      },
      stubs: {
        'router-link': RouterLinkStub,
      },
    },
    props: {
      item: {
        label: 'Computer',
        visible: () => true,
      },
      templates: {
        item: undefined,
      },
    },
  })
})

afterEach(() => {
  vi.clearAllMocks()
})

describe('breadcrumbItem', () => {
  it('when component is mount and template.item equal to null, text should not be exists', () => {
    expect(wrapper.find('.p-menuitem-text').exists()).toBe(false)
  })

  it('when tag is triggered, onClick method should be called', async () => {
    const onClickSpy = vi.spyOn(wrapper.vm as unknown as BreadcrumbItemVM, 'onClick')
    const tag = wrapper.find('a')

    tag.trigger('click')
    expect(tag.exists()).toBe(true)
    expect(onClickSpy).toHaveBeenCalled()
  })

  it('when onClick method called and item has a command callback, callback should be triggered', async () => {
    await wrapper.setProps({
      item: {
        label: 'Computer',
        visible: () => false,
        command: vi.fn(),
      },
    })

    const spy = vi.spyOn((wrapper.vm as unknown as BreadcrumbItemVM).item, 'command')

    ;(wrapper.vm as unknown as BreadcrumbItemVM).onClick()
    expect(spy).toHaveBeenCalled()
  })

  it('when item prop has a visible, visible method should be return falsy', async () => {
    await wrapper.setProps({
      item: {
        label: 'Computer',
        visible: false,
        command: vi.fn(),
      },
    })

    expect((wrapper.vm as unknown as BreadcrumbItemVM).visible()).toBeFalsy()
  })

  it('when item prop has a disabled function, disabled method should be return truthy', async () => {
    await wrapper.setProps({
      item: {
        disabled: () => true,
      },
    })

    expect((wrapper.vm as unknown as BreadcrumbItemVM).disabled()).toBeTruthy()
  })

  it('when item prop has a label function, disabled method should be return truthy', async () => {
    await wrapper.setProps({
      item: {
        label: () => true,
      },
    })

    expect((wrapper.vm as unknown as BreadcrumbItemVM).label()).toBeTruthy()
  })

  it('when item prop has a icon, icon element class should contain item prop icon', async () => {
    await wrapper.setProps({
      item: { icon: 'di-discord' },
    })

    expect(wrapper.find('a > span').classes()).toContain('di-discord')
  })
})
