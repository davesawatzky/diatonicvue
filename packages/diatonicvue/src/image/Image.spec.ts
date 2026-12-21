import { mount } from '@vue/test-utils'
import { ZIndex } from 'diatonicuix/utils/zindex'
import DiatonicVue from 'diatonicvue/config'
import Image from './Image.vue'

describe('image.vue', () => {
  it('should exist', () => {
    const wrapper = mount(Image, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
        },
      },
      props: {
        src: 'images/galleria/galleria1.jpg',
      },
    })

    expect(wrapper.find('.p-image.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-image.p-component img').attributes().src).toBe('images/galleria/galleria1.jpg')
  })

  it('should preview', async () => {
    const wrapper = mount(Image, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
        },
      },
      props: {
        src: 'images/galleria/galleria1.jpg',
        preview: true,
      },
    })

    expect(wrapper.find('.p-image-preview').exists()).toBe(true)
    expect(wrapper.find('.p-image-toolbar').exists()).toBe(false)
    expect(wrapper.find('.p-image-preview-mask').exists()).toBe(true)

    await wrapper.setData({ maskVisible: true })

    expect(wrapper.find('.p-image-mask').exists()).toBe(true)
    expect(wrapper.find('.p-image-toolbar').exists()).toBe(true)
  })

  it('should unblock body scroll and clear z-index when unmounted while preview is open', async () => {
    const clearSpy = vi.spyOn(ZIndex, 'clear')
    const wrapper = mount(Image, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
        },
      },
      props: {
        src: 'images/galleria/galleria1.jpg',
        preview: true,
      },
    })

    await wrapper.find('.p-image-preview-mask').trigger('click')
    expect(document.body.classList.contains('p-overflow-hidden')).toBe(true)

    const maskEl = wrapper.find('.p-image-mask').element
    wrapper.unmount()

    expect(clearSpy).toHaveBeenCalledWith(maskEl)
    expect(document.body.classList.contains('p-overflow-hidden')).toBe(false)
    clearSpy.mockRestore()
  })
})
