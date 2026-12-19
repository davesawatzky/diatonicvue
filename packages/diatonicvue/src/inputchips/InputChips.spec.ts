import { mount } from '@vue/test-utils'
import InputChips from './InputChips.vue'

// Declared prop types the tests feed null to: the runtime accepts null (Vue skips
// validation for null), the declared types don't include it.
type InputChipsProps = InstanceType<typeof InputChips>['$props']
type ModelValueProp = NonNullable<InputChipsProps['modelValue']>

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface InputChipsVM {
  addItem: (...args: unknown[]) => unknown
}

describe('inputChips.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof InputChips>>

  beforeEach(() => {
    wrapper = mount(InputChips, {
      props: {
        modelValue: null as unknown as ModelValueProp,
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-inputchips.p-component.p-inputwrapper').exists()).toBe(true)
    expect(wrapper.find('ul.p-inputwrapper-filled').exists()).toBe(false)
    expect(wrapper.find('li.p-inputchips-input-item').exists()).toBe(true)
  })

  it('should add item', async () => {
    const addItem = vi.spyOn(wrapper.vm as unknown as InputChipsVM, 'addItem')

    await (wrapper.vm as unknown as InputChipsVM).addItem({}, 'DiatonicVue', false)

    await wrapper.setProps({
      modelValue: ['DiatonicVue'],
    })

    expect(addItem).toHaveBeenCalled()
    expect(wrapper.findAll('.p-chip').length).toBe(1)
    expect(wrapper.find('.p-chip-label').exists()).toBe(true)
    expect(wrapper.find('.p-chip-label').text()).toBe('DiatonicVue')
  })

  it('should have correct custom chip removal icon', async () => {
    await wrapper.setProps({
      modelValue: ['foo', 'bar'],
      chipIcon: 'di di-discord',
    })

    const icon = wrapper.find('[data-pc-section="removeicon"]')

    expect(icon.classes()).toContain('di-discord')
  })
})
