import { mount } from '@vue/test-utils'
import { addClass } from 'diatonicuix/utils/dom'
import DiatonicVue from 'diatonicvue/config'
import { describe, expect, it, vi } from 'vitest'
import Drawer from './Drawer.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface DrawerVM {
  containerVisible: boolean
  onEnter: () => void
  onAfterEnter: () => void
  onBeforeLeave: () => void
  onLeave: () => void
  onAfterLeave: () => void
  onKeydown: (event: { code: string }) => void
}

vi.mock('diatonicuix/utils/dom', async (getModule) => {
  const original = (await getModule()) as typeof import('diatonicuix/utils/dom')

  return {
    ...original,
    addClass: vi.fn(),
    removeClass: vi.fn(),
  }
})
describe('drawer.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Drawer>>

  beforeEach(async () => {
    wrapper = mount(Drawer, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
        },
      },
      props: {
        visible: true,
        bazeZIndex: 1000,
      },
      slots: {
        default: `<h3>Left Drawer</h3>`,
        header: `<span class="header">Header Template</span>`,
      },
    })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('when mask element triggered, drawer should be hide', async () => {
    // Behavioral equivalent of the `wrapper.vm` spy on `hide`: the mask handler
    // dispatches hide() through closure bindings (script setup has no `this`),
    // so a vm spy cannot intercept the internal call. Asserting the emitted
    // payload asserts the same public behavior (Chip.spec precedent).
    await wrapper.find('.p-drawer-mask').trigger('mousedown')

    expect(wrapper.emitted()['update:visible']).toEqual([
      [false],
    ])
  })

  it('when transition trigger to onEnter, drawer should be visible', async () => {
    // Behavioral equivalent of the `wrapper.vm` spy on `focus`: onEnter calls
    // focus() through a closure binding, so a vm spy cannot intercept the
    // internal call. focus() lands on the close button (no [autofocus] element
    // in the provided slots), so spying the button element's focus proves the
    // same public behavior (Chip.spec precedent). NB: VTU mounts detached by
    // default, so document.activeElement cannot change here.
    const focusSpy = vi.spyOn(wrapper.find('.p-drawer-close-button').element as HTMLElement, 'focus')

    await (wrapper.vm as unknown as DrawerVM).onEnter()

    expect(wrapper.emitted().show.length).toBe(1)
    expect((wrapper.vm as unknown as DrawerVM).containerVisible).toBeTruthy()
    expect(focusSpy).toHaveBeenCalled()
  })

  it('when transition trigger to onLeave, hide should be triggered', async () => {
    await (wrapper.vm as unknown as DrawerVM).onLeave()

    expect(wrapper.emitted().hide.length).toBe(1)
  })

  it('when transition trigger to onAfterEnter, enableDocumentSettings should be triggered', async () => {
    // Behavioral equivalent of the `enableDocumentSettings` vm spy: onAfterEnter
    // dispatches it through a closure binding, so a vm spy cannot intercept the
    // internal call. With modal:false the method binds the capture-phase
    // outside-click listener, so a document click reaching hide() proves the
    // method ran (Chip.spec precedent).
    await wrapper.setProps({ modal: false })
    await (wrapper.vm as unknown as DrawerVM).onAfterEnter()

    document.dispatchEvent(new MouseEvent('click', { bubbles: true }))

    expect(wrapper.emitted()['update:visible']).toEqual([
      [false],
    ])
  })

  it('when keydown is triggered , hide method should be triggered', async () => {
    await (wrapper.vm as unknown as DrawerVM).onKeydown({ code: 'Escape' })

    expect(wrapper.emitted()['update:visible'].length).toBe(1)
  })

  it('when close button is clicked , hide method should be triggered', async () => {
    const closeBtn = wrapper.find('.p-drawer-close-button')

    await closeBtn.trigger('click')

    expect(wrapper.emitted()['update:visible'].length).toBe(1)
  })

  it('when component is unmount , unbindOutsideClickListenerSpy method should be triggered', async () => {
    // Behavioral equivalent of the `unbindOutsideClickListener` vm spy: the
    // beforeUnmount hook dispatches it through a closure binding, so a vm spy
    // cannot intercept the internal call. With modal:false + onAfterEnter the
    // capture-phase listener is bound, so spying document.removeEventListener
    // proves the unbind ran (Chip.spec precedent). NB: `Drawer.container` is
    // the original's options-object field (always null) — preserved verbatim
    // on the component via defineOptions, asserted below.
    await wrapper.setProps({ modal: false })
    await (wrapper.vm as unknown as DrawerVM).onAfterEnter()

    const removeSpy = vi.spyOn(document, 'removeEventListener')
    await wrapper.unmount()

    expect(removeSpy).toHaveBeenCalledWith('click', expect.any(Function), true)
    expect(Drawer.container).toBe(null)
  })

  it('when onBeforeLeave is triggered , addClass util should be called', async () => {
    await wrapper.setProps({ modal: true })
    const vm = wrapper.vm as unknown as DrawerVM
    vm.onBeforeLeave()

    expect(addClass).toHaveBeenCalled()
  })

  it('when onAfterLeave is triggered , containerVisible should be false', async () => {
    (wrapper.vm as unknown as DrawerVM).onAfterLeave()

    expect((wrapper.vm as unknown as DrawerVM).containerVisible).toBeFalsy()
  })

  it('when component is mounted , dismissable property should still be reactive', async () => {
    await wrapper.setProps({ dismissable: false, visible: true })

    await wrapper.setProps({ dismissable: true })

    expect((wrapper.vm as unknown as DrawerVM).containerVisible).toBeTruthy()
  })
})
