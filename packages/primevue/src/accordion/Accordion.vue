<script>
import ChevronRightIcon from '@primevue/icons/chevronright'
import ChevronUpIcon from '@primevue/icons/chevronup'
import AccordionContent from 'primevue/accordioncontent'
import AccordionHeader from 'primevue/accordionheader'
import AccordionPanel from 'primevue/accordionpanel'
import { mergeProps } from 'vue'
import BaseAccordion from './BaseAccordion.vue'

export default {
  name: 'Accordion',
  components: {
    AccordionPanel,
    AccordionHeader,
    AccordionContent,
    ChevronUpIcon,
    ChevronRightIcon,
  },
  extends: BaseAccordion,
  inheritAttrs: false,
  emits: [
    'update:value',
    'update:activeIndex',
    'tab-open',
    'tab-close',
    'tab-click',
  ],
  data() {
    return {
      d_value: this.value,
    }
  },
  computed: {
    // @deprecated since v4.
    tabs() {
      return this.$slots.default().reduce((tabs, child) => {
        if (this.isAccordionTab(child)) {
          tabs.push(child)
        }
        else if (child.children && child.children instanceof Array) {
          child.children.forEach((nestedChild) => {
            if (this.isAccordionTab(nestedChild)) {
              tabs.push(nestedChild)
            }
          })
        }

        return tabs
      }, [])
    },
    hasAccordionTab() {
      return this.tabs.length
    },
  },
  watch: {
    value(newValue) {
      this.d_value = newValue
    },
    activeIndex: {
      immediate: true,
      handler(newValue) {
        if (this.hasAccordionTab) {
          this.d_value = this.multiple
            ? newValue?.map(String)
            : newValue?.toString()
        }
      },
    },
  },
  methods: {
    isItemActive(value) {
      return this.multiple
        ? this.d_value?.includes(value)
        : this.d_value === value
    },
    updateValue(newValue) {
      const active = this.isItemActive(newValue)

      if (this.multiple) {
        if (active) {
          this.d_value = this.d_value.filter(v => v !== newValue)
        }
        else {
          if (this.d_value)
            this.d_value.push(newValue)
          else this.d_value = [newValue]
        }
      }
      else {
        this.d_value = active ? null : newValue
      }

      this.$emit('update:value', this.d_value)

      // @deprecated since v4.
      this.$emit('update:activeIndex', this.multiple
        ? this.d_value?.map(Number)
        : Number(this.d_value))
      this.$emit(active ? 'tab-close' : 'tab-open', {
        originalEvent: undefined,
        index: Number(newValue),
      })
    },
    // @deprecated since v4. Use new structure instead.
    isAccordionTab(child) {
      return child.type.name === 'AccordionTab'
    },
    getTabProp(tab, name) {
      return tab.props ? tab.props[name] : undefined
    },
    getKey(tab, index) {
      return this.getTabProp(tab, 'header') || index
    },
    getHeaderPT(tab, index) {
      return {
        root: mergeProps({
          onClick: event => this.onTabClick(event, index),
        }, this.getTabProp(tab, 'headerProps'), this.getTabPT(tab, 'header', index)),
        toggleicon: mergeProps(this.getTabProp(tab, 'headeractionprops'), this.getTabPT(tab, 'headeraction', index)),
      }
    },
    getContentPT(tab, index) {
      return {
        root: mergeProps(this.getTabProp(tab, 'contentProps'), this.getTabPT(tab, 'toggleablecontent', index)),
        transition: this.getTabPT(tab, 'transition', index),
        content: this.getTabPT(tab, 'content', index),
      }
    },
    getTabPT(tab, key, index) {
      const count = this.tabs.length
      const tabMetaData = {
        props: tab.props || {},
        parent: {
          instance: this,
          props: this.$props,
          state: this.$data,
        },
        context: {
          index,
          count,
          first: index === 0,
          last: index === count - 1,
          active: this.isItemActive(`${index}`),
        },
      }

      return mergeProps(this.ptm(`accordiontab.${key}`, tabMetaData), this.ptmo(this.getTabProp(tab, 'pt'), key, tabMetaData))
    },
    onTabClick(event, index) {
      this.$emit('tab-click', { originalEvent: event, index })
    },
  },
}
</script>

<template>
  <div :class="cx('root')" v-bind="ptmi('root')">
    <template v-if="hasAccordionTab">
      <AccordionPanel v-for="(tab, i) of tabs" :key="getKey(tab, i)" :value="`${i}`" :pt="{ root: getTabPT(tab, 'root', i) }" :disabled="getTabProp(tab, 'disabled')">
        <AccordionHeader :class="getTabProp(tab, 'headerClass')" :pt="getHeaderPT(tab, i)">
          <component :is="tab.children.headericon" v-if="tab.children && tab.children.headericon" :is-tab-active="isItemActive(`${i}`)" :active="isItemActive(`${i}`)" :index="i" />
          <span v-if="tab.props && tab.props.header" v-bind="getTabPT(tab, 'headertitle', i)">{{ tab.props.header }}</span>
          <template #toggleicon="slotProps">
            <component
              :is="$slots.collapseicon ? $slots.collapseicon : collapseIcon ? 'span' : 'ChevronDownIcon'"
              v-if="slotProps.active"
              :class="[collapseIcon, slotProps.class]"
              aria-hidden="true"
              v-bind="getTabPT(tab, 'headericon', i)"
            />
            <component :is="$slots.expandicon ? $slots.expandicon : expandIcon ? 'span' : 'ChevronUpIcon'" v-else :class="[expandIcon, slotProps.class]" aria-hidden="true" v-bind="getTabPT(tab, 'headericon', i)" />
          </template>
          <component :is="tab.children.header" v-if="tab.children && tab.children.header" />
        </AccordionHeader>
        <AccordionContent :pt="getContentPT(tab, i)">
          <component :is="tab" />
        </AccordionContent>
      </AccordionPanel>
    </template>

    <slot v-else />
  </div>
</template>
