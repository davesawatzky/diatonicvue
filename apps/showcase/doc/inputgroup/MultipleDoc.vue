<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<InputGroup class="sm:w-96!">
    <InputGroupAddon>
        <i class="di di-clock"></i>
    </InputGroupAddon>
    <InputGroupAddon>
        <i class="di di-star-fill"></i>
    </InputGroupAddon>
    <InputNumber placeholder="Price" />
    <InputGroupAddon>$</InputGroupAddon>
    <InputGroupAddon>.00</InputGroupAddon>
</InputGroup>
`,
  options: `
<template>
    <div class="card flex justify-center">
        <InputGroup class="sm:w-96!">
            <InputGroupAddon>
                <i class="di di-clock"></i>
            </InputGroupAddon>
            <InputGroupAddon>
                <i class="di di-star-fill"></i>
            </InputGroupAddon>
            <InputNumber placeholder="Price" />
            <InputGroupAddon>$</InputGroupAddon>
            <InputGroupAddon>.00</InputGroupAddon>
        </InputGroup>
    </div>
</template>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <InputGroup class="sm:w-96!">
            <InputGroupAddon>
                <i class="di di-clock"></i>
            </InputGroupAddon>
            <InputGroupAddon>
                <i class="di di-star-fill"></i>
            </InputGroupAddon>
            <InputNumber placeholder="Price" />
            <InputGroupAddon>$</InputGroupAddon>
            <InputGroupAddon>.00</InputGroupAddon>
        </InputGroup>
    </div>
</template>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Multiple add-ons can be placed inside the same group.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <InputGroup class="sm:w-96!">
      <InputGroupAddon>
        <i class="di di-clock" />
      </InputGroupAddon>
      <InputGroupAddon>
        <i class="di di-star-fill" />
      </InputGroupAddon>
      <InputNumber placeholder="Price" />
      <InputGroupAddon>$</InputGroupAddon>
      <InputGroupAddon>.00</InputGroupAddon>
    </InputGroup>
  </div>
  <DocSectionCode :code="code" />
</template>
