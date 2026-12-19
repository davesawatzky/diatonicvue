<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import AngleDoubleLeftIcon from '@diatonicvue/icons/angledoubleleft'
import vRipple from 'diatonicvue/ripple'
import { useAttrs } from 'vue'

defineOptions({
  name: 'FirstPageLink',
})

const props = defineProps({
  ...baseComponentProps,
  // Own prop (verbatim — FirstPageLink extends BaseComponent directly).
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

// NB: the original's `:is="template || 'AngleDoubleLeftIcon'"` string
// fallback does not resolve script-setup bindings (resolveAsset checks the
// `components` option / global registry only) → binding form, identical DOM
// output (ToastMessage/Dialog precedent).
</script>

<template>
  <button v-ripple :class="base.cx('first')" type="button" v-bind="getPTOptions('first')" data-pc-group-section="pagebutton">
    <component :is="template || AngleDoubleLeftIcon" :class="base.cx('firstIcon')" v-bind="getPTOptions('firstIcon')" />
  </button>
</template>
