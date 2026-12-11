<script>
import { cn } from '@primeuix/utils'
import { setAttribute } from '@primeuix/utils/dom'
import { isEmpty } from '@primeuix/utils/object'
import { ZIndex } from '@primeuix/utils/zindex'
import Portal from 'primevue/portal'
import ToastEventBus from 'primevue/toasteventbus'
import BaseToast from './BaseToast.vue'
import ToastMessage from './ToastMessage.vue'

let messageIdx = 0

export default {
  name: 'Toast',
  components: {
    ToastMessage,
    Portal,
  },
  extends: BaseToast,
  inheritAttrs: false,
  emits: ['close', 'life-end'],
  data() {
    return {
      messages: [],
    }
  },
  styleElement: null,
  computed: {
    dataP() {
      return cn({
        [this.position]: this.position,
      })
    },
  },
  mounted() {
    ToastEventBus.on('add', this.onAdd)
    ToastEventBus.on('remove', this.onRemove)
    ToastEventBus.on('remove-group', this.onRemoveGroup)
    ToastEventBus.on('remove-all-groups', this.onRemoveAllGroups)

    if (this.breakpoints) {
      this.createStyle()
    }
  },
  beforeUnmount() {
    this.destroyStyle()

    if (this.$refs.container && this.autoZIndex) {
      ZIndex.clear(this.$refs.container)
    }

    ToastEventBus.off('add', this.onAdd)
    ToastEventBus.off('remove', this.onRemove)
    ToastEventBus.off('remove-group', this.onRemoveGroup)
    ToastEventBus.off('remove-all-groups', this.onRemoveAllGroups)
  },
  methods: {
    add(message) {
      message.id ??= messageIdx++

      this.messages = [...this.messages, message]
    },
    remove(params) {
      const index = this.messages.findIndex(m => m.id === params.message.id)

      if (index !== -1) {
        this.messages.splice(index, 1)
        this.$emit(params.type, { message: params.message })
      }
    },
    onAdd(message) {
      if (this.group == message.group) {
        this.add(message)
      }
    },
    onRemove(message) {
      this.remove({ message, type: 'close' })
    },
    onRemoveGroup(group) {
      if (this.group === group) {
        this.messages = []
      }
    },
    onRemoveAllGroups() {
      this.messages.forEach(message => this.$emit('close', { message }))
      this.messages = []
    },
    onEnter() {
      if (this.autoZIndex) {
        ZIndex.set('modal', this.$refs.container, this.baseZIndex || this.$primevue.config.zIndex.modal)
      }
    },
    onLeave() {
      if (this.$refs.container && this.autoZIndex && isEmpty(this.messages)) {
        setTimeout(() => {
          ZIndex.clear(this.$refs.container)
        }, 200)
      }
    },
    createStyle() {
      if (!this.styleElement && !this.isUnstyled) {
        this.styleElement = document.createElement('style')
        this.styleElement.type = 'text/css'
        setAttribute(this.styleElement, 'nonce', this.$primevue?.config?.csp?.nonce)
        document.head.appendChild(this.styleElement)

        let innerHTML = ''

        for (const breakpoint in this.breakpoints) {
          let breakpointStyle = ''

          for (const styleProp in this.breakpoints[breakpoint]) {
            breakpointStyle += `${styleProp}:${this.breakpoints[breakpoint][styleProp]}!important;`
          }

          innerHTML += `
                        @media screen and (max-width: ${breakpoint}) {
                            .p-toast[${this.$attrSelector}] {
                                ${breakpointStyle}
                            }
                        }
                    `
        }

        this.styleElement.innerHTML = innerHTML
      }
    },
    destroyStyle() {
      if (this.styleElement) {
        document.head.removeChild(this.styleElement)
        this.styleElement = null
      }
    },
  },
}
</script>

<template>
  <Portal>
    <div ref="container" :class="cx('root')" :style="sx('root', true, { position })" :data-p="dataP" v-bind="ptmi('root')">
      <transition-group name="p-toast-message" tag="div" v-bind="{ ...ptm('transition') }" @enter="onEnter" @leave="onLeave">
        <ToastMessage
          v-for="msg of messages"
          :key="msg.id"
          :message="msg"
          :templates="$slots"
          :close-icon="closeIcon"
          :info-icon="infoIcon"
          :warn-icon="warnIcon"
          :error-icon="errorIcon"
          :success-icon="successIcon"
          :close-button-props="closeButtonProps"
          :on-mouse-enter="onMouseEnter"
          :on-mouse-leave="onMouseLeave"
          :on-click="onClick"
          :unstyled="unstyled"
          :pt="pt"
          @close="remove($event)"
        />
      </transition-group>
    </div>
  </Portal>
</template>
