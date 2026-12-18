import { mount } from '@vue/test-utils'
import Knob from './Knob.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface KnobVM {
  onClick: (...args: unknown[]) => unknown
}

describe('knob.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Knob>>

  beforeEach(() => {
    wrapper = mount(Knob, {
      props: {
        modelValue: 20,
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-knob.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-knob-text').text()).toBe('20')
  })

  it('should change with click event', async () => {
    const event = { offsetX: 100, offsetY: 100 }

    await (wrapper.vm as unknown as KnobVM).onClick(event)

    expect(wrapper.emitted('update:modelValue')![0]).toEqual([95])
  })

  it('should min - max work', async () => {
    await wrapper.setProps({ min: -50, max: 50 })

    const event = { offsetX: 100, offsetY: 100 }

    await (wrapper.vm as unknown as KnobVM).onClick(event)

    expect(wrapper.emitted('update:modelValue')![0]).toEqual([45])
  })

  it('should step work', async () => {
    await wrapper.setProps({ step: 10 })

    const event = { offsetX: 18, offsetY: 30 }

    await (wrapper.vm as unknown as KnobVM).onClick(event)

    expect(wrapper.emitted('update:modelValue')![0]).toEqual([30])
  })

  it('should work with string valueTemplate', async () => {
    await wrapper.setProps({ valueTemplate: '{value}%' })

    expect(wrapper.find('.p-knob-text').text()).toBe('20%')
  })

  it('should work with function valueTemplate', async () => {
    await wrapper.setProps({
      valueTemplate: (val: number) => val * 10,
    })

    expect(wrapper.find('.p-knob-text').text()).toBe('200')
  })

  it('should render the value arc at the correct circle position', async () => {
    // Regression guard for the batch-2b (9b1f4fe6d) sign flip: valueY used
    // `midY + Math.sin(...)` while min/max/zero use `midY - Math.sin(...)`,
    // mirroring the arc endpoint off the knob circle (value=50 sank into the
    // bottom gap; value=0 drew a half-arc). The endpoint must sit on the knob
    // circle at the value angle, with the same y-convention as the other points.
    const Math_PI = 3.14159265358979
    const radius = 40
    const midX = 50
    const midY = 50
    const minRadians = (4 * Math_PI) / 3
    const maxRadians = -Math_PI / 3

    for (const v of [0, 25, 50, 75, 100]) {
      await wrapper.setProps({ modelValue: v })

      const d = wrapper.findAll('path')[1].attributes('d')!
      const nums = d.match(/-?\d+(\.\d+)?/g)!.map(Number)
      const endX = nums[nums.length - 2]
      const endY = nums[nums.length - 1]

      const theta = ((v - 0) * (maxRadians - minRadians)) / (100 - 0) + minRadians
      const expectedX = midX + Math.cos(theta) * radius
      const expectedY = midY - Math.sin(theta) * radius

      expect(endX).toBeCloseTo(expectedX, 6)
      expect(endY).toBeCloseTo(expectedY, 6)
    }
  })
})
