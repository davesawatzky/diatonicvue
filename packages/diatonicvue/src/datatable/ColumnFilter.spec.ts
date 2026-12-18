import { FilterMatchMode } from '@diatonicvue/core/api'
import { mount } from '@vue/test-utils'
import DiatonicVue from 'diatonicvue/config'
import { nextTick } from 'vue'
import Checkbox from '../checkbox/Checkbox.vue'
import Column from '../column/Column.vue'
import Select from '../select/Select.vue'
import ColumnFilter from './ColumnFilter.vue'
import DataTable from './DataTable.vue'

// ColumnFilter's exposed surface is assembled at runtime (Object.assign onto
// a record handed to useBaseComponent), so the instance type doesn't carry it.
interface ColumnFilterVM {
  onOverlayEnter: (el: Element) => unknown
}

// Regression coverage for the DataTable advanced-filter bug: clicking inside
// the column-filter popup — specifically a teleported nested overlay such as a
// #filter Select/MultiSelect/DatePicker — dismissed the popup before the change
// could be applied, so the filter never "stuck".
//
// Root cause: the column filter binds its outside-click listener on `document`
// in the CAPTURE phase. A nested overlay renders into <body> via Portal, so its
// options live outside the filter overlay's DOM subtree; once `onContentClick`
// began resetting `selfClick` (the #8460 fix), such a click was misread as an
// outside click. The option rows even carry `@click.stop`, so the nested
// component's own 'overlay-click' announcement never reaches the filter either.
// `isOutsideClicked` now recognises those overlays by their
// `data-pc-section="overlay"/"panel"` marker (mirroring BodyCell's guard).

const rows = [
  { id: 1, status: 'Approved', verified: true },
  { id: 2, status: 'Rejected', verified: false },
]

function fireClick(el: Element | null) {
  el!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
  el!.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }))
  el!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
}

const tick = () => new Promise(resolve => setTimeout(resolve, 0))

function mountWithFilter(slotTemplate: string) {
  return mount(DataTable, {
    global: {
      plugins: [DiatonicVue],
      components: { Column, Select, Checkbox },
    },
    props: {
      value: rows,
      filters: {
        status: { value: null, matchMode: FilterMatchMode.EQUALS },
        verified: { value: null, matchMode: FilterMatchMode.EQUALS },
      },
      filterDisplay: 'menu',
    },
    slots: { default: slotTemplate },
    attachTo: document.body,
  })
}

async function openFilterMenu(wrapper: ReturnType<typeof mountWithFilter>) {
  fireClick(wrapper.find('.p-datatable-column-filter-button').element)
  await nextTick()

  const overlay = document.querySelector('.p-datatable-filter-overlay')!
  // Vue Test Utils stubs <transition>, so the overlay's @enter hook — which
  // binds the outside-click listener — never runs under jsdom. Invoke the real
  // enter logic so the listener is bound exactly as a browser's transition
  // would bind it.
  ;(wrapper.findComponent(ColumnFilter).vm as unknown as ColumnFilterVM).onOverlayEnter(overlay)
  await nextTick()

  return overlay
}

describe('column filter checks', () => {
  let wrapper: ReturnType<typeof mountWithFilter> | undefined

  afterEach(() => {
    wrapper?.unmount()
    wrapper = undefined
  })

  describe('nested overlays in the filter menu', () => {
    const statusColumn = `
      <Column field="status" header="Status" :show-filter-match-modes="false">
        <template #filter="{ filterModel }">
          <Select v-model="filterModel.value" :options="['Approved', 'Rejected', 'Pending']" placeholder="Select One" />
        </template>
      </Column>
    `

    it('should keep the popup open when an option of a nested overlay is clicked', async () => {
      wrapper = mountWithFilter(statusColumn)
      await nextTick()
      const overlay = await openFilterMenu(wrapper)
      expect(overlay).toBeTruthy()

      // open the nested Select and pick an option
      fireClick(overlay.querySelector('.p-select'))
      await nextTick()
      await tick()
      const option = document.querySelector('.p-select-overlay .p-select-option')
      expect(option).toBeTruthy()
      fireClick(option)
      await nextTick()
      await tick()

      // the filter popup must remain open so the change can be applied
      expect(document.querySelector('.p-datatable-filter-overlay')).toBeTruthy()
    })

    it('should still close the popup on an outside click after a nested interaction', async () => {
      wrapper = mountWithFilter(statusColumn)
      await nextTick()
      await openFilterMenu(wrapper)

      fireClick(document.querySelector('.p-datatable-filter-overlay .p-select'))
      await nextTick()
      await tick()
      fireClick(document.querySelector('.p-select-overlay .p-select-option'))
      await nextTick()
      await tick()

      // #8460 must stay fixed: the FIRST genuine outside click closes it
      document.body.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
      await nextTick()
      await tick()

      expect(document.querySelector('.p-datatable-filter-overlay')).toBeFalsy()
    })
  })

  describe('inline filter controls', () => {
    it('should keep the popup open and toggle a checkbox filter', async () => {
      wrapper = mountWithFilter(`
        <Column field="verified" header="Verified" :show-filter-match-modes="false">
          <template #filter="{ filterModel }">
            <Checkbox v-model="filterModel.value" binary input-id="verified-filter" />
          </template>
        </Column>
      `)
      await nextTick()
      const overlay = await openFilterMenu(wrapper)
      expect(overlay).toBeTruthy()

      const input = overlay.querySelector('#verified-filter') as HTMLInputElement
      expect(input).toBeTruthy()
      expect(input.checked).toBe(false)

      fireClick(input)
      await nextTick()
      await tick()

      // popup stays open AND the new value sticks
      const reopened = document.querySelector('.p-datatable-filter-overlay')
      expect(reopened).toBeTruthy()
      expect((reopened!.querySelector('#verified-filter') as HTMLInputElement).checked).toBe(true)
    })
  })
})
