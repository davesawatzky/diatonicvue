<script setup lang="ts">
import type { MenuItem } from 'diatonicvue/menuitem'
import type { PropType } from 'vue'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ChevronRightIcon from '@diatonicvue/icons/chevronright'
import BreadcrumbStyle from 'diatonicvue/breadcrumb/style'
import { provide } from 'vue'
import BreadcrumbItem from './BreadcrumbItem.vue'

defineOptions({
  name: 'Breadcrumb',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseBreadcrumb.vue props (verbatim — <script setup> has no props inheritance)
  model: {
    type: Array as PropType<MenuItem[]>,
    default: null,
  },
  home: {
    type: null,
    default: null,
  },
})

const base = useBaseComponent(props, { style: BreadcrumbStyle })

// Provide $pcBreadcrumb and $parentInstance (mirroring BaseBreadcrumb's provide topology)
provide('$pcBreadcrumb', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <nav :class="base.cx('root')" v-bind="base.ptmi('root')">
    <ol :class="base.cx('list')" v-bind="base.ptm('list')">
      <BreadcrumbItem v-if="home" :item="home" :class="base.cx('homeItem')" :templates="$slots" :pt="pt" :unstyled="unstyled" v-bind="base.ptm('homeItem')" />
      <template v-for="(item, i) of model" :key="`${item.label}_${i}`">
        <li v-if="home || i !== 0" :class="base.cx('separator')" v-bind="base.ptm('separator')">
          <slot name="separator">
            <ChevronRightIcon aria-hidden="true" :class="base.cx('separatorIcon')" v-bind="base.ptm('separatorIcon')" />
          </slot>
        </li>
        <BreadcrumbItem :item="item" :index="i" :templates="$slots" :pt="pt" :unstyled="unstyled" />
      </template>
    </ol>
  </nav>
</template>
