<script setup lang="ts">
import TerminalService from 'diatonicvue/terminalservice'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('Terminal'),
    key: 'Terminal',
  },
])

function commandHandler(evt: unknown) {
  const text = String(evt ?? '')
  let response
  const argsIndex = text.indexOf(' ')
  const command = argsIndex !== -1
    ? text.substring(0, argsIndex)
    : text
  switch (command) {
    case 'date':
      response = `Today is ${new Date().toDateString()}`
      break
    case 'greet':
      response = `Hola ${text.substring(argsIndex + 1)}`
      break
    case 'random':
      response = Math.floor(Math.random() * 100)
      break
    default:
      response = `Unknown command: ${command}`
  }
  TerminalService.emit('response', response)
}

onMounted(() => {
  TerminalService.on('command', commandHandler)
})
onBeforeUnmount(() => {
  TerminalService.off('command', commandHandler)
})
</script>

<template>
  <DocPTViewer :docs="docs">
    <div>
      <p>Enter "<strong>date</strong>" to display the current date, "<strong>greet {0}</strong>" for a message and "<strong>random</strong>" to get a random number.</p>
      <Terminal welcome-message="Welcome to DiatonicVue" prompt="diatonicvue $" aria-label="DiatonicVue Terminal Service" />
    </div>
  </DocPTViewer>
</template>
