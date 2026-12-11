<script setup lang="ts">
import { ref } from 'vue'
import Checkbox from '@/volt/Checkbox.vue'

const pizza = ref(null)

const code = ref(`
<template>
    <div class="card flex flex-wrap justify-center gap-4">
        <div class="flex items-center gap-2">
            <Checkbox v-model="pizza" inputId="ingredient1" name="pizza" value="Cheese" />
            <label for="ingredient1"> Cheese </label>
        </div>
        <div class="flex items-center gap-2">
            <Checkbox v-model="pizza" inputId="ingredient2" name="pizza" value="Mushroom" />
            <label for="ingredient2"> Mushroom </label>
        </div>
        <div class="flex items-center gap-2">
            <Checkbox v-model="pizza" inputId="ingredient3" name="pizza" value="Pepper" />
            <label for="ingredient3"> Pepper </label>
        </div>
        <div class="flex items-center gap-2">
            <Checkbox v-model="pizza" inputId="ingredient4" name="pizza" value="Onion" />
            <label for="ingredient4"> Onion </label>
        </div>
    </div>
</template>

<script setup lang="ts">
import Checkbox from '@/volt/Checkbox.vue';
import { ref } from 'vue';

const pizza = ref(null);
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Multiple checkboxes can be grouped together.</p>
  </DocSectionText>
  <div class="card flex flex-wrap justify-center gap-4">
    <div class="flex items-center gap-2">
      <Checkbox v-model="pizza" input-id="ingredient1" name="pizza" value="Cheese" />
      <label for="ingredient1"> Cheese </label>
    </div>
    <div class="flex items-center gap-2">
      <Checkbox v-model="pizza" input-id="ingredient2" name="pizza" value="Mushroom" />
      <label for="ingredient2"> Mushroom </label>
    </div>
    <div class="flex items-center gap-2">
      <Checkbox v-model="pizza" input-id="ingredient3" name="pizza" value="Pepper" />
      <label for="ingredient3"> Pepper </label>
    </div>
    <div class="flex items-center gap-2">
      <Checkbox v-model="pizza" input-id="ingredient4" name="pizza" value="Onion" />
      <label for="ingredient4"> Onion </label>
    </div>
  </div>
  <DocSectionCode :code="code" />
</template>
