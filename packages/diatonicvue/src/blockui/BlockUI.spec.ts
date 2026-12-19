import { mount } from '@vue/test-utils'
import DiatonicVue from 'diatonicvue/config'
import { beforeEach, expect } from 'vitest'
import BlockUI from './BlockUI.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface BlockUIVM {
  block: (...args: unknown[]) => unknown
  isBlocked: unknown
  removeMask: (...args: unknown[]) => unknown
}

let wrapper!: ReturnType<typeof mount<typeof BlockUI>>

describe('blockUI.vue', () => {
  beforeEach(() => {
    wrapper = mount(BlockUI, {
      attachTo: document.body,
      global: {
        plugins: [DiatonicVue],
        stubs: {
          teleport: true,
        },
      },
    })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('when blocked props is true, block method should be triggered on mounted hook', async () => {
    // Behavioral equivalent of the `BlockUI.methods` definition-object spy:
    // script setup has no `methods` object, so assert the observable effect
    // of block() having run in the mounted hook.
    wrapper = mount(BlockUI, {
      props: {
        blocked: true,
      },
    })

    expect((wrapper.vm as unknown as BlockUIVM).isBlocked).toBe(true)
    expect(wrapper.emitted().block?.length).toBe(1)
  })

  it('when blocked props value is changed, block or unblock method should be triggered', async () => {
    // Behavioral equivalent of the `wrapper.vm` spies: the watch invokes
    // block/unblock through closure bindings (script setup), which vm spies
    // cannot intercept. Assert the observable effects instead, including the
    // deferred removeMask (300ms fallback timer) via fake timers.
    vi.useFakeTimers()

    await wrapper.setProps({ blocked: true })

    expect(wrapper.emitted().block?.length).toBe(1)
    expect(wrapper.find('.p-blockui-mask').exists()).toBe(true)

    await wrapper.setProps({ blocked: false })

    vi.advanceTimersByTime(300)

    expect(wrapper.emitted().unblock?.length).toBe(1)

    vi.useRealTimers()
  })

  it('when block method triggered, mask should be added on DOM', async () => {
    await wrapper.setProps({ fullScreen: true })
    await (wrapper.vm as unknown as BlockUIVM).block()

    expect(document.querySelector('.p-blockui')).not.toBe(null)
  })

  it('when removeMask method triggered, isBlocked should be false and emitted', async () => {
    wrapper = mount(BlockUI, {
      props: {
        blocked: true,
      },
      slots: {
        default: 'test',
      },
    })
    await (wrapper.vm as unknown as BlockUIVM).removeMask()

    expect((wrapper.vm as unknown as BlockUIVM).isBlocked).toBe(false)
    expect(wrapper.emitted().unblock.length).toBe(1)
  })
})
