import type { Ref } from 'vue'
import type { MenuMethods } from './Menu'
import { mount } from '@vue/test-utils'
import DiatonicVue from 'diatonicvue/config'
import { h, ref } from 'vue'
import Menu from './Menu.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface MenuVM {
  toggle: (...args: unknown[]) => unknown
}

// The `this.$toast` shape the command fixtures below reach for: module-scope
// arrows capture the ESM `this` (undefined), and the tests never fire the
// callbacks — the cast keeps the fixture text verbatim.
interface MenuToastHost {
  $toast: {
    add: (...args: unknown[]) => unknown
  }
}

describe('menu.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Menu>>

  beforeEach(() => {
    wrapper = mount(Menu, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          'router-link': true,
          'teleport': true,
        },
      },
      props: {
        model: [
          {
            label: 'Options',
            items: [
              {
                label: 'Update',
                icon: 'di di-refresh',
                command: () => {
                  (this as unknown as MenuToastHost).$toast.add({
                    severity: 'success',
                    summary: 'Updated',
                    detail: 'Data Updated',
                    life: 3000,
                  })
                },
              },
              {
                label: 'Delete',
                icon: 'di di-times',
                command: () => {
                  (this as unknown as MenuToastHost).$toast.add({
                    severity: 'warn',
                    summary: 'Delete',
                    detail: 'Data Deleted',
                    life: 3000,
                  })
                },
              },
            ],
          },
          {
            label: 'Navigate',
            items: [
              {
                label: 'Vue Website',
                icon: 'di di-external-link',
                url: 'https://vuejs.org/',
              },
              {
                label: 'Router',
                icon: 'di di-upload',
                to: '/fileupload',
              },
            ],
          },
        ],
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-menu.p-component').exists()).toBe(true)
    expect(wrapper.findAll('.p-menu-submenu-label').length).toBe(2)
    expect(wrapper.findAll('.p-menu-submenu-label')[0].text()).toBe('Options')
    expect(wrapper.findAll('.p-menu-item').length).toBe(4)
    expect(wrapper.findAll('.p-menu-item')[0].find('span.p-menu-item-label').text()).toBe('Update')
    expect(wrapper.findAll('.p-menu-item')[2].find('a').attributes().href).toBe('https://vuejs.org/')
  })

  it('should popup work', async () => {
    await wrapper.setProps({ popup: true })

    await (wrapper.vm as unknown as MenuVM).toggle({})

    expect(wrapper.find('.p-menu.p-component').exists()).toBe(true)
  })

  it('should expose the public methods through the component ref', () => {
    let menuRef!: Ref<MenuMethods | undefined>
    const Host = {
      setup() {
        menuRef = ref()

        return () => h(Menu, {
          ref: menuRef,
          popup: true,
          model: [
            { label: 'Options' },
          ],
        })
      },
    }

    mount(Host, {
      global: {
        plugins: [DiatonicVue],
        stubs: {
          'router-link': true,
          'teleport': true,
        },
      },
    })

    // Regression: `<script setup>` components are closed by default — without
    // the `exposed` channel, template refs see only the facade and `toggle`
    // is undefined (the showcase popup docs broke on exactly this).
    expect(typeof menuRef.value!.toggle).toBe('function')
    expect(typeof menuRef.value!.show).toBe('function')
    expect(typeof menuRef.value!.hide).toBe('function')
  })
})
