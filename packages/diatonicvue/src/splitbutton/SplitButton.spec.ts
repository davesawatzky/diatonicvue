import { mount } from '@vue/test-utils'
import DiatonicVue from 'diatonicvue/config'
import SplitButton from './SplitButton.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface SplitButtonVM {
  onDefaultButtonClick: (...args: unknown[]) => unknown
  onDropdownButtonClick: (...args: unknown[]) => unknown
}

describe('splitButton.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof SplitButton>>

  beforeEach(async () => {
    wrapper = mount(SplitButton, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          'teleport': true,
          'router-link': true,
        },
      },
      props: {
        label: 'Save',
        model: [
          {
            label: 'Update',
            icon: 'pi pi-refresh',
          },
          {
            label: 'Delete',
            icon: 'pi pi-times',
          },
          {
            label: 'Vue Website',
            icon: 'pi pi-external-link',
            command: () => {
              window.location.href = 'https://vuejs.org/'
            },
          },
          { label: 'Upload', icon: 'pi pi-upload', to: '/fileupload' },
        ],
      },
    })

    await (wrapper.vm as unknown as SplitButtonVM).onDropdownButtonClick()
  })

  it('should exist', () => {
    expect(wrapper.find('.p-splitbutton.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-tieredmenu.p-component').exists()).toBe(true)
    expect(wrapper.findAll('li.p-tieredmenu-item').length).toBe(4)
    expect(wrapper.find('.p-splitbutton-button').exists()).toBe(true)
    expect(wrapper.find('.p-button-label').text()).toBe('Save')
  })

  it('should hide when default button is clicked', async () => {
    await (wrapper.vm as unknown as SplitButtonVM).onDefaultButtonClick()

    expect(wrapper.emitted('click')![0]).toEqual([undefined])
  })
})
