<script>
import { find, findSingle, scrollInView, setAttribute } from '@primeuix/utils/dom'
import { findIndexInList, isNotEmpty } from '@primeuix/utils/object'
import AngleDoubleDownIcon from '@primevue/icons/angledoubledown'
import AngleDoubleUpIcon from '@primevue/icons/angledoubleup'
import AngleDownIcon from '@primevue/icons/angledown'
import AngleUpIcon from '@primevue/icons/angleup'
import Button from 'primevue/button'
import Listbox from 'primevue/listbox'
import Ripple from 'primevue/ripple'
import BaseOrderList from './BaseOrderList.vue'

export default {
  name: 'OrderList',
  components: {
    Listbox,
    Button,
    AngleUpIcon,
    AngleDownIcon,
    AngleDoubleUpIcon,
    AngleDoubleDownIcon,
  },
  directives: {
    ripple: Ripple,
  },
  extends: BaseOrderList,
  inheritAttrs: false,
  emits: [
    'update:modelValue',
    'reorder',
    'update:selection',
    'selection-change',
    'focus',
    'blur',
  ],
  itemTouched: false,
  reorderDirection: null,
  styleElement: null,
  list: null,
  data() {
    return {
      d_selection: this.selection,
    }
  },
  computed: {
    moveUpAriaLabel() {
      return this.$primevue.config.locale.aria ? this.$primevue.config.locale.aria.moveUp : undefined
    },
    moveTopAriaLabel() {
      return this.$primevue.config.locale.aria ? this.$primevue.config.locale.aria.moveTop : undefined
    },
    moveDownAriaLabel() {
      return this.$primevue.config.locale.aria ? this.$primevue.config.locale.aria.moveDown : undefined
    },
    moveBottomAriaLabel() {
      return this.$primevue.config.locale.aria ? this.$primevue.config.locale.aria.moveBottom : undefined
    },
    hasSelectedOption() {
      return isNotEmpty(this.d_selection)
    },
  },
  beforeUnmount() {
    this.destroyStyle()
  },
  updated() {
    if (this.reorderDirection) {
      this.updateListScroll()
      this.reorderDirection = null
    }
  },
  mounted() {
    if (this.responsive) {
      this.createStyle()
    }
  },
  methods: {
    updateSelection(event) {
      this.$emit('update:selection', this.d_selection)
      this.$emit('selection-change', {
        originalEvent: event,
        value: this.d_selection,
      })
    },
    onChangeSelection(params) {
      this.d_selection = params.value
      this.updateSelection(params.event)
    },
    onListFocus(event) {
      this.$emit('focus', event)
    },
    onListBlur(event) {
      this.$emit('blur', event)
    },
    onReorderUpdate(event, value) {
      this.$emit('update:modelValue', value)
      this.$emit('reorder', {
        originalEvent: event,
        value,
        direction: this.reorderDirection,
      })
    },
    moveUp(event) {
      if (this.d_selection) {
        const value = [...this.modelValue]

        for (let i = 0; i < this.d_selection.length; i++) {
          const selectedItem = this.d_selection[i]
          const selectedItemIndex = findIndexInList(selectedItem, value)

          if (selectedItemIndex !== 0) {
            const movedItem = value[selectedItemIndex]
            const temp = value[selectedItemIndex - 1]

            value[selectedItemIndex - 1] = movedItem
            value[selectedItemIndex] = temp
          }
          else {
            break
          }
        }

        this.reorderDirection = 'up'
        this.onReorderUpdate(event, value)
      }
    },
    moveTop(event) {
      if (this.d_selection) {
        const value = [...this.modelValue]

        for (let i = 0; i < this.d_selection.length; i++) {
          const selectedItem = this.d_selection[i]
          const selectedItemIndex = findIndexInList(selectedItem, value)

          if (selectedItemIndex !== 0) {
            const movedItem = value.splice(selectedItemIndex, 1)[0]

            value.unshift(movedItem)
          }
          else {
            break
          }
        }

        this.reorderDirection = 'top'
        this.onReorderUpdate(event, value)
      }
    },
    moveDown(event) {
      if (this.d_selection) {
        const value = [...this.modelValue]

        for (let i = this.d_selection.length - 1; i >= 0; i--) {
          const selectedItem = this.d_selection[i]
          const selectedItemIndex = findIndexInList(selectedItem, value)

          if (selectedItemIndex !== value.length - 1) {
            const movedItem = value[selectedItemIndex]
            const temp = value[selectedItemIndex + 1]

            value[selectedItemIndex + 1] = movedItem
            value[selectedItemIndex] = temp
          }
          else {
            break
          }
        }

        this.reorderDirection = 'down'
        this.onReorderUpdate(event, value)
      }
    },
    moveBottom(event) {
      if (this.d_selection) {
        const value = [...this.modelValue]

        for (let i = this.d_selection.length - 1; i >= 0; i--) {
          const selectedItem = this.d_selection[i]
          const selectedItemIndex = findIndexInList(selectedItem, value)

          if (selectedItemIndex !== value.length - 1) {
            const movedItem = value.splice(selectedItemIndex, 1)[0]

            value.push(movedItem)
          }
          else {
            break
          }
        }

        this.reorderDirection = 'bottom'
        this.onReorderUpdate(event, value)
      }
    },
    updateListScroll() {
      this.list = findSingle(this.$refs.listbox.$el, '[data-pc-section="list"]')

      const listItems = find(this.list, '[data-pc-section="item"][data-p-selected="true"]')

      if (listItems && listItems.length) {
        switch (this.reorderDirection) {
          case 'up':
            scrollInView(this.list, listItems[0])
            break

          case 'top':
            this.list.scrollTop = 0
            break

          case 'down':
            scrollInView(this.list, listItems[listItems.length - 1])
            break

          case 'bottom':
            this.list.scrollTop = this.list.scrollHeight
            break

          default:
            break
        }
      }
    },
    createStyle() {
      if (!this.styleElement && !this.isUnstyled) {
        this.styleElement = document.createElement('style')
        this.styleElement.type = 'text/css'
        setAttribute(this.styleElement, 'nonce', this.$primevue?.config?.csp?.nonce)
        document.head.appendChild(this.styleElement)

        const innerHTML = `
@media screen and (max-width: ${this.breakpoint}) {
    .p-orderlist[${this.$attrSelector}] {
        flex-direction: column;
    }

    .p-orderlist[${this.$attrSelector}] .p-orderlist-controls {
        flex-direction: row;
    }
}
`

        this.styleElement.innerHTML = innerHTML
      }
    },
    destroyStyle() {
      if (this.styleElement) {
        document.head.removeChild(this.styleElement)
        this.styleElement = null
      }
    },
    moveDisabled() {
      return this.disabled
        ? true
        : !!(!this.d_selection || !this.d_selection.length)
    },
  },
}
</script>

<template>
  <div :class="cx('root')" v-bind="ptmi('root')">
    <div :class="cx('controls')" v-bind="ptm('controls')">
      <slot name="controlsstart" />
      <Button :aria-label="moveUpAriaLabel" :disabled="moveDisabled()" v-bind="{ ...buttonProps, ...moveUpButtonProps }" :pt="ptm('pcMoveUpButton')" :unstyled="unstyled" @click="moveUp">
        <template #icon>
          <slot name="moveupicon">
            <AngleUpIcon v-bind="ptm('pcMoveUpButton').icon" data-pc-section="moveupicon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveTopAriaLabel" :disabled="moveDisabled()" v-bind="{ ...buttonProps, ...moveTopButtonProps }" :pt="ptm('pcMoveTopButton')" :unstyled="unstyled" @click="moveTop">
        <template #icon>
          <slot name="movetopicon">
            <AngleDoubleUpIcon v-bind="ptm('pcMoveTopButton').icon" data-pc-section="movetopicon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveDownAriaLabel" :disabled="moveDisabled()" v-bind="{ ...buttonProps, ...moveDownButtonProps }" :pt="ptm('pcMoveDownButton')" :unstyled="unstyled" @click="moveDown">
        <template #icon>
          <slot name="movedownicon">
            <AngleDownIcon v-bind="ptm('pcMoveDownButton').icon" data-pc-section="movedownicon" />
          </slot>
        </template>
      </Button>
      <Button :aria-label="moveBottomAriaLabel" :disabled="moveDisabled()" v-bind="{ ...buttonProps, ...moveBottomButtonProps }" :pt="ptm('pcMoveBottomButton')" :unstyled="unstyled" @click="moveBottom">
        <template #icon>
          <slot name="movebottomicon">
            <AngleDoubleDownIcon v-bind="ptm('pcMoveBottomButton').icon" data-pc-section="movebottomicon" />
          </slot>
        </template>
      </Button>
      <slot name="controlsend" />
    </div>
    <Listbox
      :id="$id"
      ref="listbox"
      :model-value="d_selection"
      :options="modelValue"
      multiple
      :meta-key-selection="metaKeySelection"
      :list-style="listStyle"
      :scroll-height="scrollHeight"
      :tabindex="tabindex"
      :data-key="dataKey"
      :auto-option-focus="autoOptionFocus"
      :focus-on-hover="focusOnHover"
      :striped="striped"
      :disabled="disabled"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :pt="ptm('pcListbox')"
      :unstyled="unstyled"
      @focus="onListFocus"
      @blur="onListBlur"
      @change="onChangeSelection"
    >
      <template v-if="$slots.header" #header>
        <slot name="header" />
      </template>
      <template #option="{ option, selected, index }">
        <slot :name="$slots.option ? 'option' : 'item'" :item="option" :option="option" :selected="selected" :index="index" />
      </template>
      <!-- //TODO: item slot deprecated since v4.0. Use option slot. -->
    </Listbox>
  </div>
</template>
