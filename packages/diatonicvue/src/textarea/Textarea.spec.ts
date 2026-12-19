import { mount } from '@vue/test-utils'
import Textarea from './Textarea.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface TextareaVM {
  onInput: (...args: unknown[]) => unknown
  resize: (...args: unknown[]) => unknown
}

describe('textarea.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Textarea>>

  beforeEach(() => {
    wrapper = mount(Textarea, {
      props: {
        modelValue: '',
        rows: 1,
        cols: 1,
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-textarea.p-component').exists()).toBe(true)
    expect(wrapper.attributes().rows).toBe('1')
    expect(wrapper.attributes().cols).toBe('1')
  })

  it('should be autoresized', async () => {
    await wrapper.setProps({ autoResize: true })

    expect(wrapper.find('.p-textarea-resizable').exists()).toBe(true)
  })

  it('should input', async () => {
    await (wrapper.vm as unknown as TextareaVM).onInput({
      target: { value: 'diatonicvue' },
    })

    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['diatonicvue'])
  })

  it('should resize', async () => {
    await wrapper.setProps({ autoResize: true })
    const textarea = wrapper.find('textarea')

    await (wrapper.vm as unknown as TextareaVM).onInput({
      target: { value: 'diatonicvue\ndiatonicvue\ndiatonicvue' },
    })
    await (wrapper.vm as unknown as TextareaVM).resize()
    await wrapper.vm.$nextTick()

    expect(textarea.element.style.height).not.toBe('auto')
  })
})
