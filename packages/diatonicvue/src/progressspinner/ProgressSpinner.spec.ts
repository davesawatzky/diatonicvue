import { mount } from '@vue/test-utils'
import ProgressSpinner from './ProgressSpinner.vue'

describe('progressSpinner.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof ProgressSpinner>>

  beforeEach(() => {
    wrapper = mount(ProgressSpinner, {
      props: {
        strokeWidth: '8',
        fill: 'green',
        animationDuration: '.5s',
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-progressspinner').exists()).toBe(true)
    expect(wrapper.find('svg.p-progressspinner-spin').exists()).toBe(true)
    // jsdom >= 20 (cssstyle) normalizes '.5s' to '0.5s' on serialization
    expect(wrapper.find('svg.p-progressspinner-spin').attributes().style).toBe('animation-duration: 0.5s;')
    expect(wrapper.find('circle.p-progressspinner-circle').attributes().fill).toBe('green')
    expect(wrapper.find('circle.p-progressspinner-circle').attributes().strokeMiterlimit).toBe('10')
  })
})
