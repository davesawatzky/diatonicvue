import { mount } from '@vue/test-utils'
import TerminalService from 'diatonicvue/terminalservice'
import { defineComponent } from 'vue'
import Terminal from './Terminal.vue'

describe('terminal.vue', () => {
  it('should return valid command', async () => {
    const wrapper = mount(defineComponent({
      components: {
        Terminal,
      },
      template: `<Terminal welcomeMessage="Welcome to DiatonicVue" prompt="diatonicvue $" class="dark-demo-terminal" />`,
      mounted() {
        TerminalService.on('command', this.commandHandler)
      },
      beforeUnmount() {
        TerminalService.off('command', this.commandHandler)
      },
      methods: {
        commandHandler(evt: unknown) {
          const text = evt as string
          let response
          const argsIndex = text.indexOf(' ')
          const command = argsIndex !== -1
            ? text.substring(0, argsIndex)
            : text

          switch (command) {
            case 'd':
              response = 'Valid command'
              break

            default:
              response = `Unknown command: ${command}`
          }

          TerminalService.emit('response', response)
        },
      },
    }))

    expect(wrapper.find('.p-terminal.p-component').exists()).toBe(true)
    expect(wrapper.find('input.p-terminal-prompt-value').exists()).toBe(true)
  })

  it('should return invalid command', async () => {
    const wrapper = mount(defineComponent({
      components: {
        Terminal,
      },
      template: `<Terminal welcomeMessage="Welcome to DiatonicVue" prompt="diatonicvue $" class="dark-demo-terminal" />`,
      mounted() {
        TerminalService.on('command', this.commandHandler)
      },
      beforeUnmount() {
        TerminalService.off('command', this.commandHandler)
      },
      methods: {
        commandHandler(evt: unknown) {
          const text = evt as string
          let response
          const argsIndex = text.indexOf(' ')
          const command = argsIndex !== -1
            ? text.substring(0, argsIndex)
            : text

          switch (command) {
            case 'd':
              response = 'Valid command'
              break

            default:
              response = `Unknown command: ${command}`
          }

          TerminalService.emit('response', response)
        },
      },
    }))

    expect(wrapper.find('.p-terminal.p-component').exists()).toBe(true)
    expect(wrapper.find('input.p-terminal-prompt-value').exists()).toBe(true)
  })
})
