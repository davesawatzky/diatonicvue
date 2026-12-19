import { mount } from '@vue/test-utils'
import DiatonicVue from 'diatonicvue/config'
import Dialog from './Dialog.vue'

describe('dialog.vue', () => {
  it('is Dialog element exist', async () => {
    const wrapper = mount(Dialog, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
          transition: false,
        },
      },
      props: {
        visible: false,
      },
      data() {
        return {
          containerVisible: true,
        }
      },
    })

    expect(wrapper.find('.p-dialog.p-component').exists()).toBe(false)

    await wrapper.setProps({ visible: true })

    expect(wrapper.find('.p-dialog.p-component').exists()).toBe(true)
  })

  it('slot checks', async () => {
    const wrapper = mount(Dialog, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
        },
      },
      slots: {
        default: '<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit</p>',
        footer: '<p>Dialog Footer</p>',
      },
      data() {
        return {
          containerVisible: true,
        }
      },
    })

    await wrapper.setProps({ visible: true })

    expect(wrapper.find('.p-dialog-content').exists()).toBe(true)
    expect(wrapper.find('.p-dialog-footer').exists()).toBe(true)
  })
})

describe('closable', () => {
  it('should have custom close icon when provided', async () => {
    const wrapper = mount(Dialog, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
        },
      },
      props: {
        closable: true,
        closeIcon: 'di di-discord',
        showHeader: true,
        visible: false,
      },
      data() {
        return {
          containerVisible: true,
        }
      },
    })

    await wrapper.setProps({ visible: true })

    const icon = wrapper.find('.p-dialog-close-button .p-button-icon')

    expect(icon.classes()).toContain('di-discord')
  })
})

describe('maximizable', () => {
  it('should have custom maximize and minimize icons when provided', async () => {
    const wrapper = mount(Dialog, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
        },
      },
      props: {
        maximizable: true,
        maximizeIcon: 'di di-discord',
        minimizeIcon: 'di di-facebook',
        showHeader: true,
        visible: false,
      },
      data() {
        return {
          containerVisible: true,
        }
      },
    })

    await wrapper.setProps({ visible: true })
    await wrapper.setData({ maximized: false })

    let icon = wrapper.find('.p-dialog-maximize-button .p-button-icon')

    expect(icon.classes()).toContain('di-discord')

    await wrapper.setData({ maximized: true })

    icon = wrapper.find('.p-dialog-maximize-button .p-button-icon')

    expect(icon.classes()).toContain('di-facebook')
  })
})
