<script>
import { cn } from '@primeuix/utils'
import { find, findSingle } from '@primeuix/utils/dom'
import { findIndexInList } from '@primeuix/utils/object'
import StepperSeparator from '../stepper/StepperSeparator.vue'
import BaseStepPanel from './BaseStepPanel.vue'

export default {
  name: 'StepPanel',
  components: {
    StepperSeparator,
  },
  extends: BaseStepPanel,
  inject: {
    $pcStepper: { default: null },
    $pcStepItem: { default: null },
    $pcStepList: { default: null },
  },
  inheritAttrs: false,
  data() {
    return {
      isSeparatorVisible: false,
    }
  },
  computed: {
    active() {
      const activeValue = this.$pcStepItem
        ? this.$pcStepItem?.value
        : this.value

      return activeValue === this.$pcStepper?.d_value
    },
    isVertical() {
      return !!this.$pcStepItem
    },
    activeValue() {
      return this.isVertical ? this.$pcStepItem?.value : this.value
    },
    id() {
      return `${this.$pcStepper?.$id}_steppanel_${this.activeValue}`
    },
    ariaControls() {
      return `${this.$pcStepper?.$id}_step_${this.activeValue}`
    },
    a11yAttrs() {
      return {
        'id': this.id,
        'role': 'tabpanel',
        'aria-controls': this.ariaControls,
        'data-pc-name': 'steppanel',
        'data-p-active': this.active,
      }
    },
    ptParams() {
      return {
        context: {
          active: this.active,
        },
      }
    },
    dataP() {
      return cn({
        vertical: this.$pcStepItem != null,
      })
    },
  },
  mounted() {
    this.updateSeparator()
  },
  updated() {
    this.updateSeparator()
  },
  methods: {
    updateSeparator() {
      if (this.$el) {
        const stepElements = find(this.$pcStepper.$el, '[data-pc-name="step"]')
        const stepPanelEl = findSingle(this.isVertical ? this.$pcStepItem?.$el : this.$pcStepList?.$el, '[data-pc-name="step"]')
        const stepPanelIndex = findIndexInList(stepPanelEl, stepElements)

        this.isSeparatorVisible = this.isVertical && stepPanelIndex !== stepElements.length - 1
      }
    },
    getPTOptions(key) {
      const _ptm = key === 'root'
        ? this.ptmi
        : this.ptm

      return _ptm(key, {
        context: {
          active: this.active,
        },
      })
    },
    updateValue(val) {
      this.$pcStepper.updateValue(val)
    },
  },
}
</script>

<template>
  <template v-if="isVertical">
    <template v-if="!asChild">
      <transition name="p-collapsible" v-bind="ptm('transition')">
        <component :is="as" v-show="active" :id="id" :class="cx('root')" role="tabpanel" :aria-controls="ariaControls" :data-p="dataP" v-bind="getPTOptions('root')">
          <div :class="cx('contentWrapper')" v-bind="ptm('contentWrapper', ptParams)">
            <StepperSeparator v-if="isSeparatorVisible" :data-p="dataP" />
            <div :class="cx('content')" :data-p="dataP" v-bind="getPTOptions('content')">
              <slot :active="active" :activate-callback="(val) => updateValue(val)" />
            </div>
          </div>
        </component>
      </transition>
    </template>
    <slot v-else :active="active" :a11y-attrs="a11yAttrs" :activate-callback="(val) => updateValue(val)" />
  </template>
  <template v-else>
    <template v-if="!asChild">
      <component :is="as" v-show="active" :id="id" :class="cx('root')" role="tabpanel" :aria-controls="ariaControls" v-bind="getPTOptions('root')">
        <slot :active="active" :activate-callback="(val) => updateValue(val)" />
      </component>
    </template>
    <slot v-else-if="asChild && active" :active="active" :a11y-attrs="a11yAttrs" :activate-callback="(val) => updateValue(val)" />
  </template>
</template>
