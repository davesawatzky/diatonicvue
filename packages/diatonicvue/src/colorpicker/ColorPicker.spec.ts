import { mount } from '@vue/test-utils'
import DiatonicVue from 'diatonicvue/config'
import ColorPicker from './ColorPicker.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface ColorPickerVM {
  onColorMousedown: (...args: unknown[]) => unknown
  onHueMousedown: (...args: unknown[]) => unknown
  onInputClick: (...args: unknown[]) => unknown
}

describe('colorPicker.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof ColorPicker>>

  beforeEach(() => {
    wrapper = mount(ColorPicker, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
        },
      },
      props: {
        modelValue: null,
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-colorpicker.p-component').exists()).toBe(true)
    expect(wrapper.find('input.p-colorpicker-preview').exists()).toBe(true)
  })

  it('should input click triggered', async () => {
    const input = wrapper.find('input.p-colorpicker-preview')
    const onInputClick = vi.spyOn(wrapper.vm as unknown as ColorPickerVM, 'onInputClick')

    await input.trigger('click')

    expect(onInputClick).toHaveBeenCalled()
    expect(wrapper.find('.p-colorpicker-panel').exists()).toBe(true)
    expect(wrapper.find('.p-colorpicker-color-selector').exists()).toBe(true)
    expect(wrapper.find('.p-colorpicker-hue').exists()).toBe(true)
  })

  it('should mouse events triggered', async () => {
    const input = wrapper.find('input.p-colorpicker-preview')

    await input.trigger('click')

    const onColorMousedown = vi.spyOn(wrapper.vm as unknown as ColorPickerVM, 'onColorMousedown')
    const onHueMousedown = vi.spyOn(wrapper.vm as unknown as ColorPickerVM, 'onHueMousedown')
    const event = {
      pageX: 100,
      pageY: 120,
      preventDefault: () => {},
    }
    const event2 = {
      pageX: 70,
      pageY: 20,
      preventDefault: () => {},
    }

    ;(wrapper.vm as unknown as ColorPickerVM).onColorMousedown(event)

    expect(onColorMousedown).toHaveBeenCalled()
    expect((wrapper.find('input.p-colorpicker-preview').element as HTMLElement).style.backgroundColor).not.toBe('rgb(255, 0, 0)')

    ;(wrapper.vm as unknown as ColorPickerVM).onHueMousedown(event2)

    expect(onHueMousedown).toHaveBeenCalled()
    expect((wrapper.find('input.p-colorpicker-preview').element as HTMLElement).style.backgroundColor).not.toBe('rgb(255, 0, 0)')
  })
})
