<script setup lang="ts">
import { DiatonicIcons } from '@diatonicvue/core/api'
import { ref } from 'vue'

const items = ref([
  {
    label: 'File',
    items: [
      {
        label: 'New',
        icon: DiatonicIcons.PLUS,
      },
      {
        label: 'Open',
        icon: DiatonicIcons.DOWNLOAD,
      },
    ],
  },
])
const code = ref({
  basic: `
<template>
    <div class="card flex justify-center">
        <Menu :model="items" />
    </div>
</template>

<script>
import { DiatonicIcons } from '@diatonicvue/core/api';

export default {
    data() {
        return {
            items: [
                {
                    label: 'File',
                    items: [
                        { label: 'New', icon: DiatonicIcons.PLUS },
                        { label: 'Open', icon: DiatonicIcons.DOWNLOAD }
                    ]
                }
            ]
        };
    }
};
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Constants API is available to reference icons easily when used programmatically.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Menu :model="items" />
  </div>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
