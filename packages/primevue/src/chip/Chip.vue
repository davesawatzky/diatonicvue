<script>
import { cn } from '@primeuix/utils'
import TimesCircleIcon from '@primevue/icons/timescircle'
import BaseChip from './BaseChip.vue'

export default {
  name: 'Chip',
  components: {
    TimesCircleIcon,
  },
  extends: BaseChip,
  inheritAttrs: false,
  emits: ['remove'],
  data() {
    return {
      visible: true,
    }
  },
  computed: {
    dataP() {
      return cn({
        removable: this.removable,
      })
    },
  },
  methods: {
    onKeydown(event) {
      if (event.key === 'Enter' || event.key === 'Backspace') {
        this.close(event)
      }
    },
    close(event) {
      this.visible = false
      this.$emit('remove', event)
    },
  },
}
</script>

<template>
  <div v-if="visible" :class="cx('root')" :aria-label="label" v-bind="ptmi('root')" :data-p="dataP">
    <slot>
      <img v-if="image" :src="image" v-bind="ptm('image')" :class="cx('image')">
      <component :is="$slots.icon" v-else-if="$slots.icon" :class="cx('icon')" v-bind="ptm('icon')" />
      <span v-else-if="icon" :class="[cx('icon'), icon]" v-bind="ptm('icon')" />
      <div v-if="label !== null" :class="cx('label')" v-bind="ptm('label')">
        {{ label }}
      </div>
    </slot>
    <slot v-if="removable" name="removeicon" :remove-callback="close" :keydown-callback="onKeydown">
      <component :is="removeIcon ? 'span' : 'TimesCircleIcon'" :class="[cx('removeIcon'), removeIcon]" v-bind="ptm('removeIcon')" @click="close" @keydown="onKeydown" />
    </slot>
  </div>
</template>
