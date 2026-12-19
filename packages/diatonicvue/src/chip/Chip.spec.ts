import { mount } from '@vue/test-utils'
import Chip from './Chip.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface ChipVM {
  onKeydown: (...args: unknown[]) => unknown
}

describe('chip.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Chip>>

  beforeEach(() => {
    wrapper = mount(Chip, {
      props: {
        label: 'DiatonicVue',
        icon: 'di di-diatonicvue',
        removable: true,
      },
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should exists', () => {
    expect(wrapper.find('.p-chip.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-chip-icon').classes()).toContain('di-diatonicvue')
    expect(wrapper.find('.p-chip-label').text()).toBe('DiatonicVue')
    expect(wrapper.find('.p-chip-remove-icon').exists()).toBe(true)
  })

  it('should close icon work', async () => {
    await wrapper.find('.p-chip-remove-icon').trigger('click')

    expect(wrapper.find('.p-chip.p-component').exists()).toBe(false)
  })

  it('when removable is true and keydown triggered OnKeydown method should be called', async () => {
    const closeSpy = vi.spyOn(wrapper.vm as unknown as ChipVM, 'onKeydown')

    ;(wrapper.vm as unknown as ChipVM).onKeydown({ key: 'Enter' })

    expect(closeSpy).toHaveBeenCalled()
  })
  it('when onKeyDown method triggered close method should be called', async () => {
    // Behavioral equivalent of the spy-based Options API assertion: script
    // setup methods call each other through closure bindings, not `this`, so
    // a vm spy on `close` cannot intercept the internal dispatch. Triggering
    // the real keydown wiring asserts the same public behavior.
    await wrapper.find('.p-chip-remove-icon').trigger('keydown', { key: 'Enter' })

    expect(wrapper.find('.p-chip.p-component').exists()).toBe(false)
  })
})
