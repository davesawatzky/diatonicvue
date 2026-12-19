import { mount } from '@vue/test-utils'
import DiatonicVue from 'diatonicvue/config'
import Toast from './Toast.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface ToastVM {
  onRemoveAllGroups: (...args: unknown[]) => unknown
  onRemoveGroup: (...args: unknown[]) => unknown
  remove: (...args: unknown[]) => unknown
}

describe('toast.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Toast>>

  beforeEach(() => {
    wrapper = mount(Toast, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
          transition: true,
        },
      },
      data() {
        return {
          messages: [
            {
              severity: 'success',
              summary: 'Success Message',
              detail: 'Message Content',
              life: 3000,
            },
          ],
        }
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-toast.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-toast-message').classes()).toContain('p-toast-message-success')
    expect(wrapper.find('.p-toast-summary').text()).toBe('Success Message')
    expect(wrapper.find('.p-toast-detail').text()).toBe('Message Content')
  })

  it('should show grouped toast', async () => {
    await wrapper.setProps({ group: 'br' })

    expect(wrapper.find('.p-toast.p-component').exists()).toBe(true)
  })

  it('should close toast', async () => {
    await (wrapper.vm as unknown as ToastVM).remove({
      message: {
        severity: 'success',
        summary: 'Success Message',
        detail: 'Message Content',
        life: 3000,
      },
      type: 'close',
    })

    expect(wrapper.emitted('close')![0][0].message).not.toBe({})
    expect(wrapper.find('.p-toast-message').exists()).toBe(false)
  })

  it('should show multiple toast', async () => {
    await wrapper.setData({
      messages: [
        {
          severity: 'info',
          summary: 'Message 1',
          detail: 'Message 1 Content',
          life: 3000,
        },
        {
          severity: 'info',
          summary: 'Message 2',
          detail: 'Message 2 Content',
          life: 3000,
        },
        {
          severity: 'info',
          summary: 'Message 3',
          detail: 'Message 3 Content',
          life: 3000,
        },
      ],
    })

    expect(wrapper.findAll('.p-toast-message').length).toBe(3)
  })

  it('should close multiple toast', async () => {
    await wrapper.setData({
      messages: [
        {
          severity: 'info',
          summary: 'Message 1',
          detail: 'Message 1 Content',
          life: 3000,
        },
        {
          severity: 'info',
          summary: 'Message 2',
          detail: 'Message 2 Content',
          life: 3000,
        },
        {
          severity: 'info',
          summary: 'Message 3',
          detail: 'Message 3 Content',
          life: 3000,
        },
      ],
    })

    await (wrapper.vm as unknown as ToastVM).onRemoveAllGroups()

    expect(wrapper.findAll('.p-toast-message').length).toBe(0)
  })

  it('should close grouped toast', async () => {
    await wrapper.setProps({ group: 'br' })

    await (wrapper.vm as unknown as ToastVM).onRemoveGroup('br')

    expect(wrapper.findAll('.p-toast-message').length).toBe(0)
  })

  describe('custom icons', () => {
    it('should have custom close icon', async () => {
      await wrapper.setProps({ closeIcon: 'di di-discord' })
      await wrapper.setData({
        messages: [
          {
            severity: 'info',
            summary: 'Message 1',
            detail: 'Message 1 Content',
            life: 3000,
          },
        ],
      })

      const icon = wrapper.find('.p-toast-close-icon')

      expect(icon.classes()).toContain('di-discord')
    })

    it('should have custom info severity icon', async () => {
      await wrapper.setProps({ infoIcon: 'di di-discord' })
      await wrapper.setData({
        messages: [
          {
            severity: 'info',
            summary: 'Message',
            detail: 'Message Content',
            life: 3000,
          },
        ],
      })

      const icon = wrapper.find('.p-toast-message-icon')

      expect(icon.classes()).toContain('di-discord')
    })

    it('should have custom warn severity icon', async () => {
      await wrapper.setProps({ warnIcon: 'di di-discord' })
      await wrapper.setData({
        messages: [
          {
            severity: 'warn',
            summary: 'Message',
            detail: 'Message Content',
            life: 3000,
          },
        ],
      })

      const icon = wrapper.find('.p-toast-message-icon')

      expect(icon.classes()).toContain('di-discord')
    })

    it('should have custom error severity icon', async () => {
      await wrapper.setProps({ errorIcon: 'di di-discord' })
      await wrapper.setData({
        messages: [
          {
            severity: 'error',
            summary: 'Message',
            detail: 'Message Content',
            life: 3000,
          },
        ],
      })

      const icon = wrapper.find('.p-toast-message-icon')

      expect(icon.classes()).toContain('di-discord')
    })

    it('should have custom success severity icon', async () => {
      await wrapper.setProps({ successIcon: 'di di-discord' })
      await wrapper.setData({
        messages: [
          {
            severity: 'success',
            summary: 'Message',
            detail: 'Message Content',
            life: 3000,
          },
        ],
      })

      const icon = wrapper.find('.p-toast-message-icon')

      expect(icon.classes()).toContain('di-discord')
    })
  })
})
