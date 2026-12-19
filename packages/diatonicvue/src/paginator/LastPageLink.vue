<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import AngleDoubleRightIcon from '@diatonicvue/icons/angledoubleright'
import vRipple from 'diatonicvue/ripple'
import { useAttrs } from 'vue'

defineOptions({
  name: 'LastPageLink',
})

const props = defineProps({
  ...baseComponentProps,
  // Own prop (verbatim — LastPageLink extends BaseComponent directly).
  template: {
    type: Function,
    default: null,
  },
})

const attrs = useAttrs()

// Declares `hostName: 'Paginator'` — the host walker resolves Paginator's
// $style through the `$parentInstance` chain (DockSub/ToastMessage
// precedent) → no own style, no state, no exposed.
const base = useBaseComponent(props, { hostName: 'Paginator' })

function getPTOptions(key: string) {
  return base.ptm(key, {
    context: {
      disabled: attrs.disabled,
    },
  })
}

// NB: the original's `:is="template || 'AngleDoubleRightIcon'"` string
// fallback does not resolve script-setup bindings (resolveAsset checks the
// `components` option / global registry only) → binding form, identical DOM
// output (ToastMessage/Dialog precedent).
</script>

<template>
  <button v-ripple :class="base.cx('last')" type="button" v-bind="getPTOptions('last')" data-pc-group-section="pagebutton">
    <component :is="template || AngleDoubleRightIcon" :class="base.cx('lastIcon')" v-bind="getPTOptions('lastIcon')" />
  </button>
</template>
