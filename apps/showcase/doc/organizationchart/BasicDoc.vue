<script setup lang="ts">
import type { OrganizationChartNode } from 'diatonicvue/organizationchart'
import { ref } from 'vue'

const data = ref<OrganizationChartNode>({
  key: '0',
  label: 'Argentina',
  children: [
    {
      key: '0_0',
      label: 'Argentina',
      children: [
        {
          key: '0_0_0',
          label: 'Argentina',
        },
        {
          key: '0_0_1',
          label: 'Croatia',
        },
      ],
    },
    {
      key: '0_1',
      label: 'France',
      children: [
        {
          key: '0_1_0',
          label: 'France',
        },
        {
          key: '0_1_1',
          label: 'Morocco',
        },
      ],
    },
  ],
})
const code = ref({
  basic: `
<OrganizationChart :value="data">
    <template #default="slotProps">
        <span>{{ slotProps.node.label }}</span>
    </template>
</OrganizationChart>
`,
  options: `
<template>
    <div class="card overflow-x-auto">
        <OrganizationChart :value="data">
            <template #default="slotProps">
                <span>{{ slotProps.node.label }}</span>
            </template>
        </OrganizationChart>
    </div>
</template>

<script>
export default {
    data() {
        return {
            data: {
                label: 'Argentina',
                children: [
                    {
                        label: 'Argentina',
                        children: [
                            {
                                label: 'Argentina'
                            },
                            {
                                label: 'Croatia'
                            }
                        ]
                    },
                    {
                        label: 'France',
                        children: [
                            {
                                label: 'France'
                            },
                            {
                                label: 'Morocco'
                            }
                        ]
                    }
                ]
            }
        };
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card overflow-x-auto">
        <OrganizationChart :value="data">
            <template #default="slotProps">
                <span>{{ slotProps.node.label }}</span>
            </template>
        </OrganizationChart>
    </div>
</template>

<script setup>
import { ref } from "vue";

const data = ref({
    label: 'Argentina',
    children: [
        {
            label: 'Argentina',
            children: [
                {
                    label: 'Argentina'
                },
                {
                    label: 'Croatia'
                }
            ]
        },
        {
            label: 'France',
            children: [
                {
                    label: 'France'
                },
                {
                    label: 'Morocco'
                }
            ]
        }
    ]
});
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>OrganizationChart requires a collection of <i>TreeNode</i> instances as a <i>value</i>.</p>
  </DocSectionText>
  <div class="card overflow-x-auto">
    <OrganizationChart :value="data">
      <template #default="slotProps">
        <span>{{ slotProps.node.label }}</span>
      </template>
    </OrganizationChart>
  </div>
  <DocSectionCode :code="code" />
</template>
