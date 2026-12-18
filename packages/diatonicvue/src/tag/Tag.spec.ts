import { mount } from '@vue/test-utils'
import Tag from './Tag.vue'

describe('tag.vue', () => {
  it('is Tag element exist', () => {
    const wrapper = mount(Tag)

    expect(wrapper.find('.p-tag.p-component').exists()).toBe(true)
  })
  it('renders props severity when passed', () => {
    const severity = 'info'
    const wrapper = mount(Tag, {
      props: { severity },
    })

    expect(wrapper.find(`.p-tag-${severity}`).exists()).toBe(true)
  })
  it('renders props value when passed', () => {
    const value = 'submit'
    const wrapper = mount(Tag, {
      props: { value },
    })

    expect(wrapper.find('span').text()).toBe(value)
  })
  it('renders props icon when passed', () => {
    const icon = 'di di-discord'
    const wrapper = mount(Tag, {
      props: { icon },
    })
    const array = icon.split(' ')
    const lastIcon = `.${array.join('.')}`

    expect(wrapper.find('.p-tag-icon').isVisible()).toBe(true)
    expect(wrapper.find(`.p-tag-icon${lastIcon}`).exists()).toBe(true)
  })
  it('should be rounded', () => {
    const wrapper = mount(Tag, {
      props: { rounded: true },
    })

    expect(wrapper.find('.p-tag-rounded').exists()).toBe(true)
  })
})
