import { mount } from '@vue/test-utils'
import DiatonicVue from 'diatonicvue/config'
import { nextTick } from 'vue'
import AutoComplete from './AutoComplete.vue'

// Declared prop types the tests feed null to: the runtime accepts null (Vue skips
// validation for null), the declared types don't include it.
type AutoCompleteProps = InstanceType<typeof AutoComplete>['$props']
type SuggestionsProp = NonNullable<AutoCompleteProps['suggestions']>

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface AutoCompleteVM {
  onInput: (...args: unknown[]) => unknown
  search: (...args: unknown[]) => unknown
}

describe('autoComplete.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof AutoComplete>>

  beforeEach(async () => {
    wrapper = mount(AutoComplete, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
        },
      },
      props: {
        suggestions: null as unknown as SuggestionsProp,
        field: 'name',
      },
      data() {
        return {
          countries: [
            { name: 'Afghanistan', code: 'AF' },
            { name: 'Bahrain', code: 'BH' },
            { name: 'Chile', code: 'CL' },
            { name: 'Denmark', code: 'DK' },
          ],
        }
      },
    })

    await wrapper.trigger('click')
  })

  it('should exists', () => {
    expect(wrapper.find('.p-autocomplete.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-autocomplete-input').exists()).toBe(true)
  })

  it('search complete', async () => {
    const event = {
      target: { value: 'b' },
    }

    ;(wrapper.vm as unknown as AutoCompleteVM).onInput(event)
    await wrapper.vm.$nextTick()

    ;(wrapper.vm as unknown as AutoCompleteVM).search(event, event.target.value, 'input')
    await wrapper.vm.$nextTick()

    await wrapper.setProps({
      suggestions: [
        { name: 'Bahrain', code: 'BH' },
      ],
    })

    expect(wrapper.find('.p-autocomplete-list').exists()).toBe(true)
    expect(wrapper.findAll('.p-autocomplete-option').length).toBe(1)
  })

  it('should show overlay and empty-message if there are no suggestions', async () => {
    const event = {
      target: { value: 'b' },
    }

    ;(wrapper.vm as unknown as AutoCompleteVM).search(event, event.target.value, 'input')
    await wrapper.vm.$nextTick()

    await wrapper.setProps({
      suggestions: [],
    })

    expect(wrapper.find('.p-autocomplete-list').exists()).toBe(true)
    expect(wrapper.findAll('.p-autocomplete-option').length).toBe(0)
    expect(wrapper.find('.p-autocomplete-empty-message').exists()).toBe(true)
  })

  it('should have correct custom icon when dropdown', async () => {
    wrapper.setProps({
      dropdown: true,
      dropdownIcon: 'di di-discord',
    })

    await nextTick()

    // trigger is a plain <button class="p-autocomplete-dropdown"> (not a Button component)
    const token = wrapper.find('.p-autocomplete-dropdown').find('span')

    expect(token.classes()).toContain('di-discord')
  })

  it('should have correct custom icon when multiple', async () => {
    wrapper.setProps({
      multiple: true,
      removeTokenIcon: 'di di-discord',
      modelValue: ['foo', 'bar'],
    })

    await nextTick()

    wrapper.findAll('.p-autocomplete-token-icon').forEach((tokenIcon) => {
      expect(tokenIcon.classes()).toContain('di-discord')
    })
  })
})
