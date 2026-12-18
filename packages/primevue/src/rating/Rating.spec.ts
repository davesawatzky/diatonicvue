import { mount } from '@vue/test-utils'
import { expect } from 'vitest'
import Rating from './Rating.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface RatingVM {
  focusedOptionIndex: unknown
  onBlur: (...args: unknown[]) => unknown
  onChange: (...args: unknown[]) => unknown
  onFocus: (...args: unknown[]) => unknown
  updateModel: (...args: unknown[]) => unknown
}

describe('rating.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Rating>>

  beforeEach(() => {
    wrapper = mount(Rating)
  })

  it('should exist', () => {
    expect(wrapper.find('.p-rating').exists()).toBe(true)
    expect(wrapper.find('.p-rating-icon').exists()).toBe(true)
  })

  it('should update model', async () => {
    await (wrapper.vm as unknown as RatingVM).updateModel({}, 5)

    expect(wrapper.emitted('update:modelValue')![0]).toEqual([5])
    expect(wrapper.emitted('change')![0]).toEqual([
      { originalEvent: {}, value: 5 },
    ])
  })

  it('when onBlur method triggered blur emitted with parameter', async () => {
    await (wrapper.vm as unknown as RatingVM).onBlur(true)

    expect((wrapper.vm as unknown as RatingVM).focusedOptionIndex).toEqual(-1)
    expect(wrapper.emitted('blur')![0]).toEqual([true])
  })

  it('when star is clicked, onOptionClick method should triggered', async () => {
    await wrapper.find('.p-rating-option').trigger('click')

    expect(wrapper.find('[data-p-focused="true"]').exists()).toBe(true)
  })

  it('when input focused, focusedOptionIndex value should changed', async () => {
    await (wrapper.vm as unknown as RatingVM).onFocus(true, 5)

    expect((wrapper.vm as unknown as RatingVM).focusedOptionIndex).toEqual(5)
    expect(wrapper.emitted('focus')![0]).toEqual([true])
  })

  it('when input changed, onOptionSelect method should triggered', async () => {
    // Behavioral equivalent of the `wrapper.vm` spy: script setup methods call
    // each other through closure bindings, not `this`, so a post-render vm spy
    // on `onOptionSelect` cannot intercept the dispatch (Chip precedent).
    // Assert the same wiring through the observable effect: onChange runs
    // onOptionSelect, which moves focusedOptionIndex and emits change.
    await (wrapper.vm as unknown as RatingVM).onChange({}, 3)

    expect((wrapper.vm as unknown as RatingVM).focusedOptionIndex).toEqual(3)
    expect(wrapper.emitted('change')![0]).toEqual([
      { originalEvent: {}, value: 3 },
    ])
  })

  it('when input changed, onOptionSelect method should triggered', async () => {
    await wrapper.setProps({ onIcon: 'test-icon' })
    await wrapper.setProps({ modelValue: 5 })

    expect(wrapper.find('.test-icon').exists()).toBe(true)
  })
})
