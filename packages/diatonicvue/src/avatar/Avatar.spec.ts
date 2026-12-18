import { mount } from '@vue/test-utils'
import { beforeEach } from 'vitest'
import Avatar from './Avatar.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface AvatarVM {
  onError: (...args: unknown[]) => unknown
}

let wrapper!: ReturnType<typeof mount<typeof Avatar>>

beforeEach(() => {
  wrapper = mount(Avatar, {
    props: {
      label: 'T',
      size: 'large',
      shape: 'circle',
      image: 'test',
    },
  })
})

describe('avatar.vue', () => {
  it('should exist', () => {
    expect(wrapper.find('.p-avatar.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-avatar-lg').exists()).toBe(true)
    expect(wrapper.find('.p-avatar-circle').exists()).toBe(true)
    expect(wrapper.find('.p-avatar-label').exists()).toBe(true)
    expect(wrapper.find('.p-avatar-label').text()).toBe('T')
  })

  it('should render image and handle error', async () => {
    await wrapper.setProps({ image: 'imageTest' })
    const image = wrapper.find('.p-avatar-image')

    await (wrapper.vm as unknown as AvatarVM).onError()

    expect(image.exists()).toBe(true)
    expect(wrapper.emitted().error.length).toBe(1)
  })
})
