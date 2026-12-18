import { mount } from '@vue/test-utils'
import DiatonicVue from 'diatonicvue/config'
import ConfirmDialog from './ConfirmDialog.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface ConfirmDialogVM {
  confirmation: Record<string, (...args: unknown[]) => unknown>
  reject: (...args: unknown[]) => unknown
}

describe('confirmDialog', () => {
  it('should exist', async () => {
    const wrapper = mount(ConfirmDialog, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
          transition: false,
        },
      },
      data() {
        return {
          confirmation: {
            message: 'Are you sure you want to proceed?',
            header: 'Confirmation',
            icon: 'di di-exclamation-triangle',
          },
          visible: true,
        }
      },
    })

    await wrapper.vm.$nextTick()

    expect(wrapper.find('.p-dialog-mask .p-dialog.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-dialog-title').text()).toBe('Confirmation')
    expect(wrapper.find('.p-confirmdialog-message').text()).toBe('Are you sure you want to proceed?')
    expect(wrapper.find('.p-confirmdialog-accept-button').text()).toBe('Yes')
    expect(wrapper.find('.p-confirmdialog-reject-button').text()).toBe('No')

    await (wrapper.vm as unknown as ConfirmDialogVM).reject()

    expect(wrapper.find('.p-dialog-mask .p-dialog.p-component').exists()).toBe(false)
  })

  it('should dialog trigger the accept function', async () => {
    const wrapper = mount(ConfirmDialog, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
          transition: false,
        },
      },
      data() {
        return {
          confirmation: {
            message: 'Are you sure you want to proceed?',
            header: 'Confirmation',
            icon: 'di di-exclamation-triangle',
            accept: () => {},
            reject: () => {},
          },
          visible: true,
        }
      },
    })

    await wrapper.vm.$nextTick()

    const acceptTriggered = vi.spyOn((wrapper.vm as unknown as ConfirmDialogVM).confirmation, 'accept')
    const CDAcceptBtn = wrapper.find('.p-confirmdialog-accept-button')

    await CDAcceptBtn.trigger('click')

    expect(acceptTriggered).toBeCalled()
  })

  it('should dialog trigger the reject function', async () => {
    const wrapper = mount(ConfirmDialog, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
          transition: false,
        },
      },
      data() {
        return {
          confirmation: {
            message: 'Are you sure you want to proceed?',
            header: 'Confirmation',
            icon: 'di di-exclamation-triangle',
            accept: () => {},
            reject: () => {},
          },
          visible: true,
        }
      },
    })

    await wrapper.vm.$nextTick()

    const rejectTriggered = vi.spyOn((wrapper.vm as unknown as ConfirmDialogVM).confirmation, 'reject')
    const CDRejectBtn = wrapper.find('.p-confirmdialog-reject-button')

    await CDRejectBtn.trigger('click')

    expect(rejectTriggered).toBeCalled()
  })

  it('should dialog close button work', async () => {
    const wrapper = mount(ConfirmDialog, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
          transition: false,
        },
      },
      data() {
        return {
          confirmation: {
            message: 'Are you sure you want to proceed?',
            header: 'Confirmation',
            icon: 'di di-exclamation-triangle',
          },
          visible: true,
        }
      },
    })

    await wrapper.vm.$nextTick()

    const dialogCloseBtn = wrapper.find('.p-dialog-header .p-button')

    await dialogCloseBtn.trigger('click')

    expect(wrapper.find('.p-dialog-mask .p-dialog.p-component').exists()).toBe(false)
  })

  it('should position work', async () => {
    const wrapper = mount(ConfirmDialog, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
          transition: false,
        },
      },
      data() {
        return {
          confirmation: {
            group: 'positionDialog',
            message: 'Do you want to delete this record?',
            header: 'Delete Confirmation',
            icon: 'di di-info-circle',
            position: 'bottom',
          },
          visible: true,
        }
      },
    })

    await wrapper.vm.$nextTick()

    expect(wrapper.find('.p-dialog-mask.p-dialog-bottom').exists()).toBe(true)
  })
})
