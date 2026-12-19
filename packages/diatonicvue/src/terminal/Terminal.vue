<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import TerminalStyle from 'diatonicvue/terminal/style'
import TerminalService from 'diatonicvue/terminalservice'
import { onBeforeUnmount, onMounted, onUpdated, provide, ref } from 'vue'

defineOptions({
  name: 'Terminal',
  inheritAttrs: false,
})

// Props verbatim from BaseTerminal.vue (<script setup> has no props
// inheritance).
const props = defineProps({
  ...baseComponentProps,
  welcomeMessage: {
    type: String,
    default: null,
  },
  prompt: {
    type: String,
    default: null,
  },
})

// Template ref for the original's `this.$refs.input` (focus management).
const input = ref<HTMLInputElement | null>(null)

// Template ref for the root element — the original's `updated()` hook reads
// `this.$el` (the root div) to auto-scroll.
const rootEl = ref<HTMLElement | null>(null)

// Mirrors the original's `data()` (commandText starts null).
const commandText = ref<string | null>(null)
const commands = ref<{ text: string, response?: unknown }[]>([])

function onClick() {
  input.value!.focus()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && commandText.value) {
    commands.value.push({ text: commandText.value })
    TerminalService.emit('command', commandText.value)
    commandText.value = ''
  }
}

function responseListener(response: unknown) {
  commands.value[commands.value.length - 1].response = response
}

onMounted(() => {
  TerminalService.on('response', responseListener)
  input.value!.focus()
})

// Original's `updated()` hook — auto-scroll to bottom on every re-render.
onUpdated(() => {
  rootEl.value!.scrollTop = rootEl.value!.scrollHeight
})

onBeforeUnmount(() => {
  TerminalService.off('response', responseListener)
})

const base = useBaseComponent(props, {
  style: TerminalStyle,
})

// Provide $pcTerminal and $parentInstance (mirroring BaseTerminal's provide
// topology)
provide('$pcTerminal', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div ref="rootEl" :class="base.cx('root')" v-bind="base.ptmi('root')" @click="onClick">
    <div v-if="welcomeMessage" :class="base.cx('welcomeMessage')" v-bind="base.ptm('welcomeMessage')">
      {{ welcomeMessage }}
    </div>
    <div :class="base.cx('commandList')" v-bind="base.ptm('content')">
      <div v-for="(command, i) of commands" :key="command.text + i.toString()" :class="base.cx('command')" v-bind="base.ptm('commands')">
        <span :class="base.cx('promptLabel')" v-bind="base.ptm('prompt')">{{ prompt }}</span>
        <span :class="base.cx('commandValue')" v-bind="base.ptm('command')">{{ command.text }}</span>
        <div :class="base.cx('commandResponse')" aria-live="polite" v-bind="base.ptm('response')">
          {{ command.response }}
        </div>
      </div>
    </div>
    <div :class="base.cx('prompt')" v-bind="base.ptm('container')">
      <span :class="base.cx('promptLabel')" v-bind="base.ptm('prompt')">{{ prompt }}</span>
      <input ref="input" v-model="commandText" :class="base.cx('promptValue')" type="text" autocomplete="off" v-bind="base.ptm('commandText')" @keydown="onKeydown">
    </div>
  </div>
</template>
