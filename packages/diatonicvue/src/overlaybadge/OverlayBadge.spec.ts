import { mount } from '@vue/test-utils'
import OverlayBadge from './OverlayBadge.vue'

describe('overlayBadge.vue', () => {
  it('should exist', () => {
    const wrapper = mount(OverlayBadge, {
      props: {
        value: '2',
      },
      slots: {
        default: '<span>content</span>',
      },
    })

    expect(wrapper.find('.p-overlaybadge').exists()).toBe(true)
    expect(wrapper.text()).toContain('content')
    expect(wrapper.find('.p-badge').exists()).toBe(true)
  })

  it('forwards value to the inner badge', () => {
    const wrapper = mount(OverlayBadge, {
      props: {
        value: '5',
        severity: 'danger',
        size: 'small',
      },
      slots: {
        default: '<span>content</span>',
      },
    })

    expect(wrapper.find('.p-badge').text()).toBe('5')
    expect(wrapper.find('.p-badge').classes().includes('p-badge-danger')).toBe(true)
    expect(wrapper.find('.p-badge').classes().includes('p-badge-sm')).toBe(true)
  })
})
