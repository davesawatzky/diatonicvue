import { mount } from '@vue/test-utils'
import DiatonicVue from 'diatonicvue/config'
import Paginator from './Paginator.vue'

// Internal script-setup surface the tests reach through `.vm` (not exposed on the instance type).
interface PaginatorVM {
  changePageToLast: (...args: unknown[]) => unknown
  d_rows: unknown
  onRowChange: (...args: unknown[]) => unknown
  pageCount: unknown
}

describe('paginator.vue', () => {
  let wrapper!: ReturnType<typeof mount<typeof Paginator>>

  beforeEach(() => {
    wrapper = mount(Paginator, {
      global: {
        plugins: [DiatonicVue],
      },
      props: {
        rows: 10,
        totalRecords: 120,
        rowsPerPageOptions: [10, 20, 30],
      },
    })
  })

  it('should exist', () => {
    expect(wrapper.find('.p-paginator.p-component').exists()).toBe(true)
    expect(wrapper.findAll('.p-paginator-page').length).toBe(5)
    expect(wrapper.find('.p-select.p-component').exists()).toBe(true)
    expect(wrapper.find('.p-select-label').text()).toBe('10')
    expect(wrapper.find('.p-paginator-first').classes()).toContain('p-disabled')
    expect(wrapper.find('.p-paginator-prev').classes()).toContain('p-disabled')
    expect((wrapper.vm as unknown as PaginatorVM).pageCount).toBe(12)
  })

  it('show jump to the end', async () => {
    await (wrapper.vm as unknown as PaginatorVM).changePageToLast({
      preventDefault: () => {},
    })

    expect(wrapper.findAll('.p-paginator-page')[4].classes()).toContain('p-paginator-page-selected')
    expect(wrapper.findAll('.p-paginator-page')[4].text()).toBe('12')
    expect(wrapper.find('.p-paginator-next').classes()).toContain('p-disabled')
    expect(wrapper.find('.p-paginator-last').classes()).toContain('p-disabled')
  })

  it('should change row count', async () => {
    await (wrapper.vm as unknown as PaginatorVM).onRowChange(20)

    expect((wrapper.vm as unknown as PaginatorVM).d_rows).toBe(20)
    expect(wrapper.emitted('update:rows')![0]).toEqual([20])
    expect((wrapper.vm as unknown as PaginatorVM).pageCount).toBe(6)

    await wrapper.setProps({ rows: 20 })

    expect(wrapper.find('.p-select-label').text()).toBe('20')
  })
})
