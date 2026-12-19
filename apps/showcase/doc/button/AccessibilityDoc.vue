<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<Button icon="di di-check" aria-label="Submit" />

<Button icon="di di-check" label="Submit" />

<Button class="youtube p-0" aria-label="Youtube">
    <i class="di di-youtube px-2"></i>
    <span class="px-4">Youtube</span>
</Button>
`,
})
</script>

<template>
  <DocSectionText id="accessibility" label="Accessibility" v-bind="$attrs">
    <h3>Screen Reader</h3>
    <p>
      Button component renders a native button element that implicitly includes any passed prop. Text to describe the button is defined with the <i>aria-label</i> prop, if not present <i>label</i> prop is used as the value. If the button is
      icon only or custom templating is used, it is recommended to use <i>aria-label</i> so that screen readers would be able to read the element properly.
    </p>

    <DocSectionCode :code="code" hide-toggle-code hide-stack-blitz v-bind="$attrs" />
    <h3>Keyboard Support</h3>
    <div class="doc-tablewrapper">
      <table class="doc-table">
        <thead>
          <tr>
            <th>Key</th>
            <th>Function</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><i>tab</i></td>
            <td>Moves focus to the button.</td>
          </tr>
          <tr>
            <td><i>enter</i></td>
            <td>Activates the button.</td>
          </tr>
          <tr>
            <td><i>space</i></td>
            <td>Activates the button.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </DocSectionText>
</template>
