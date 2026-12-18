<script setup lang="ts">
import { ref } from 'vue'

const items = ref([
  {
    label: 'Update',
    icon: 'di di-refresh',
  },
  {
    label: 'Delete',
    icon: 'di di-times',
  },
])
const code = ref({
  basic: `
<Toolbar>
    <template #start>
        <Button icon="di di-plus" class="mr-2" severity="secondary" text />
        <Button icon="di di-print" class="mr-2" severity="secondary" text />
        <Button icon="di di-upload" severity="secondary" text />
    </template>

    <template #center>
        <IconField>
            <InputIcon>
                <i class="di di-search" />
            </InputIcon>
            <InputText placeholder="Search" />
        </IconField>
    </template>

    <template #end> <SplitButton label="Save" :model="items"></SplitButton></template>
</Toolbar>
`,
  options: `
<template>
    <div class="card">
        <Toolbar>
            <template #start>
                <Button icon="di di-plus" class="mr-2" severity="secondary" text />
                <Button icon="di di-print" class="mr-2" severity="secondary" text />
                <Button icon="di di-upload" severity="secondary" text />
            </template>

            <template #center>
                <IconField>
                    <InputIcon>
                        <i class="di di-search" />
                    </InputIcon>
                    <InputText placeholder="Search" />
                </IconField>
            </template>

            <template #end> <SplitButton label="Save" :model="items"></SplitButton></template>
        </Toolbar>
    </div>
</template>

<script>
export default {
    data() {
        return {
            items: [
                {
                    label: 'Update',
                    icon: 'di di-refresh'
                },
                {
                    label: 'Delete',
                    icon: 'di di-times'
                }
            ]
        };
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card">
        <Toolbar>
            <template #start>
                <Button icon="di di-plus" class="mr-2" severity="secondary" text />
                <Button icon="di di-print" class="mr-2" severity="secondary" text />
                <Button icon="di di-upload" severity="secondary" text />
            </template>

            <template #center>
                <IconField>
                    <InputIcon>
                        <i class="di di-search" />
                    </InputIcon>
                    <InputText placeholder="Search" />
                </IconField>
            </template>

            <template #end> <SplitButton label="Save" :model="items"></SplitButton></template>
        </Toolbar>
    </div>
</template>

<script setup>
import { ref } from 'vue';

const items = ref([
    {
        label: 'Update',
        icon: 'di di-refresh'
    },
    {
        label: 'Delete',
        icon: 'di di-times'
    }
])
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Toolbar provides <i>start</i>, <i>center</i> and <i>end</i> properties to place content at these sections.</p>
  </DocSectionText>
  <div class="card">
    <Toolbar>
      <template #start>
        <Button icon="di di-plus" class="mr-2" severity="secondary" text />
        <Button icon="di di-print" class="mr-2" severity="secondary" text />
        <Button icon="di di-upload" severity="secondary" text />
      </template>

      <template #center>
        <IconField>
          <InputIcon>
            <i class="di di-search" />
          </InputIcon>
          <InputText placeholder="Search" />
        </IconField>
      </template>

      <template #end>
        <SplitButton label="Save" :model="items" />
      </template>
    </Toolbar>
  </div>
  <DocSectionCode :code="code" />
</template>
