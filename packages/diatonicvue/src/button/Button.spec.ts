import { mount } from '@vue/test-utils'
import { definePreset, usePreset, useTheme } from 'diatonicuix/themes'
import Aura from 'diatonicuix/themes/aura'
import { nextTick } from 'vue'
import Button from './Button.vue'

describe('button.vue', () => {
  it('uses the active preset for component styles and updates its tokens when the preset changes', async () => {
    useTheme({
      preset: Aura,
      options: { darkModeSelector: '.test-dark' },
    })
    const wrapper = mount(Button, {
      props: { label: 'Themed button' },
    })
    const getStylesheet = () => document.querySelector('style[data-diatonicvue-style-id="button-variables"]')?.textContent

    try {
      expect(getStylesheet()).toContain('--p-button-border-radius:var(--p-form-field-border-radius)')

      usePreset(definePreset(Aura, {
        components: {
          button: {
            root: { borderRadius: '13px' },
          },
        },
      }))
      await nextTick()

      expect(getStylesheet()).toContain('--p-button-border-radius:13px')
      expect(getStylesheet()).toContain('.test-dark')
    }
    finally {
      wrapper.unmount()
      useTheme({ preset: {} })
    }
  })

  it('is Button element exist', () => {
    const wrapper = mount(Button, {
      props: {
        label: 'Submit',
      },
    })

    expect(wrapper.find('.p-button.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-button-label').exists()).toBe(true)
  })
  it('is icon exist and right position', () => {
    const icon = 'di di-discord'
    const iconPos = 'right'
    const label = 'Save'
    const props = { icon, iconPos }
    let wrapper

    wrapper = mount(Button, {
      props,
    })

    expect(wrapper.find('.p-button-icon-only').exists()).toBe(true)

    wrapper = mount(Button, {
      props: { ...props, label },
    })

    expect(wrapper.find(`.p-button-icon.p-button-icon-${iconPos}`).exists()).toBe(true)
  })
  it('is badge working', () => {
    const badge = '5'
    const badgeClass = 'p-badge-danger'
    const wrapper = mount(Button, {
      props: { badge, badgeClass },
    })

    expect(wrapper.find('.p-badge').text()).toEqual(badge)
    expect(wrapper.find(`.${badgeClass}`).exists()).toBe(true)
  })
  it('is loading working', async () => {
    const loadingIcon = 'di di-discord'
    const wrapper = mount(Button, {
      props: {
        loading: false,
        loadingIcon,
      },
    })

    expect(wrapper.find('.p-disabled').exists()).toBe(false)

    await wrapper.setProps({ loading: true })
    const array = loadingIcon.split(' ')
    const lastIcon = `.${array.join('.')}`

    expect(wrapper.find('.p-button-loading').exists()).toBe(true)
    expect(wrapper.find(`.p-button-loading-icon${lastIcon}`).exists()).toBe(true)

    await wrapper.setProps({ loading: false })

    expect(wrapper.find('.p-button-loading').exists()).toBe(false)
  })
})
