<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { computed, mergeProps } from 'vue'

defineOptions({
  name: 'BreadcrumbItem',
})

const props = defineProps({
  ...baseComponentProps,
  // The original's own props (verbatim — <script setup> has no props inheritance)
  item: null,
  templates: null,
  index: null,
})

// BreadcrumbStyle (resolved through the host walker below) reads
// `instance.disabled()` in its item callback; the exposed object is filled
// after the composable call.
const styleExposed: Record<string, unknown> = {}

// hostName: the original declares `hostName: 'Breadcrumb'` on itself — the
// composable's $getHostInstance walker resolves the Breadcrumb host's $style
// (no own `style:` option, exactly like the original) and $name resolves
// under 'Breadcrumb' for PT lookups.
const base = useBaseComponent(props, {
  hostName: 'Breadcrumb',
  exposed: styleExposed,
})

Object.assign(styleExposed, { disabled })

const ptmOptions = computed(() => {
  return {
    context: {
      item: props.item,
      index: props.index,
    },
  }
})
const getMenuItemProps = computed(() => {
  return {
    action: mergeProps(
      {
        'class': base.cx('itemLink'),
        'aria-current': isCurrentUrl(),
        'onClick': ($event: Event) => onClick($event),
      },
      base.ptm('itemLink', ptmOptions.value),
    ),
    icon: mergeProps(
      {
        class: [
          base.cx('icon'),
          props.item.icon,
        ],
      },
      base.ptm('icon', ptmOptions.value),
    ),
    label: mergeProps(
      {
        class: base.cx('label'),
      },
      base.ptm('label', ptmOptions.value),
    ),
  }
})

function onClick(event: Event) {
  if (props.item.command) {
    props.item.command({
      originalEvent: event,
      item: props.item,
    })
  }
}

function visible() {
  return typeof props.item.visible === 'function'
    ? props.item.visible()
    : props.item.visible !== false
}

function disabled() {
  return typeof props.item.disabled === 'function'
    ? props.item.disabled()
    : props.item.disabled
}

function label() {
  return typeof props.item.label === 'function'
    ? props.item.label()
    : props.item.label
}

function isCurrentUrl() {
  const { to, url } = props.item
  const lastPath = typeof window !== 'undefined'
    ? window.location.pathname
    : ''

  return to === lastPath || url === lastPath
    ? 'page'
    : undefined
}
</script>

<template>
  <li v-if="visible()" :class="[base.cx('item'), item.class]" v-bind="base.ptm('item', ptmOptions)">
    <template v-if="!templates.item">
      <!-- NB: lazy dispatcher so vi.spyOn(wrapper.vm, 'onClick') intercepts DOM-triggered
           clicks (BreadcrumbItem.spec) — mirrors the Options API compiler's call-time
           $options.onClick read; a direct @click="onClick" captures the render-time binding. -->
      <a :href="item.url || '#'" :class="base.cx('itemLink')" :target="item.target" :aria-current="isCurrentUrl()" v-bind="base.ptm('itemLink', ptmOptions)" @click="(...args) => onClick(...args)">
        <component :is="templates.itemicon" v-if="templates && templates.itemicon" :item="item" :class="base.cx('itemIcon', ptmOptions)" />
        <span v-else-if="item.icon" :class="[base.cx('itemIcon'), item.icon]" v-bind="base.ptm('itemIcon', ptmOptions)" />
        <span v-if="item.label" :class="base.cx('itemLabel')" v-bind="base.ptm('itemLabel', ptmOptions)">{{ label() }}</span>
      </a>
    </template>
    <component :is="templates.item" v-else :item="item" :label="label()" :props="getMenuItemProps" />
  </li>
</template>
