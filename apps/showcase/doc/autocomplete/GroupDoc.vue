<script setup lang="ts">
import type { AutoCompleteCompleteEvent } from 'diatonicvue/autocomplete'
import { FilterMatchMode, FilterService } from '@diatonicvue/core/api'
import { ref } from 'vue'

const selectedCity = ref(null)
interface CityGroup { label: string, code: string, items: Array<{ label: string, value: string }> }

const filteredCities = ref<CityGroup[]>([])
const groupedCities = ref([
  {
    label: 'Germany',
    code: 'DE',
    items: [
      {
        label: 'Berlin',
        value: 'Berlin',
      },
      {
        label: 'Frankfurt',
        value: 'Frankfurt',
      },
      {
        label: 'Hamburg',
        value: 'Hamburg',
      },
      {
        label: 'Munich',
        value: 'Munich',
      },
    ],
  },
  {
    label: 'USA',
    code: 'US',
    items: [
      {
        label: 'Chicago',
        value: 'Chicago',
      },
      {
        label: 'Los Angeles',
        value: 'Los Angeles',
      },
      {
        label: 'New York',
        value: 'New York',
      },
      {
        label: 'San Francisco',
        value: 'San Francisco',
      },
    ],
  },
  {
    label: 'Japan',
    code: 'JP',
    items: [
      {
        label: 'Kyoto',
        value: 'Kyoto',
      },
      {
        label: 'Osaka',
        value: 'Osaka',
      },
      {
        label: 'Tokyo',
        value: 'Tokyo',
      },
      {
        label: 'Yokohama',
        value: 'Yokohama',
      },
    ],
  },
])
const code = ref({
  basic: `
<AutoComplete v-model="selectedCity" :suggestions="filteredCities" @complete="search" optionLabel="label" optionGroupLabel="label" optionGroupChildren="items" placeholder="Hint: type 'a'">
    <template #optiongroup="slotProps">
        <div class="flex items-center country-item">
            <img :alt="slotProps.option.label" src="https://primefaces.org/cdn/primevue/images/flag/flag_placeholder.png" :class="\`flag flag-\${slotProps.option.code.toLowerCase()} mr-2\`" style="width: 18px" />
            <div>{{ slotProps.option.label }}</div>
        </div>
    </template>
</AutoComplete>
`,
  options: `
<template>
    <div class="card flex justify-center">
        <AutoComplete v-model="selectedCity" :suggestions="filteredCities" @complete="search" optionLabel="label" optionGroupLabel="label" optionGroupChildren="items" placeholder="Hint: type 'a'">
            <template #optiongroup="slotProps">
                <div class="flex items-center country-item">
                    <img :alt="slotProps.option.label" src="https://primefaces.org/cdn/primevue/images/flag/flag_placeholder.png" :class="\`flag flag-\${slotProps.option.code.toLowerCase()} mr-2\`" style="width: 18px" />
                    <div>{{ slotProps.option.label }}</div>
                </div>
            </template>
        </AutoComplete>
    </div>
</template>

<script>
import { FilterMatchMode, FilterService } from '@diatonicvue/core/api';

export default {
    data() {
        return {
            selectedCity: null,
            filteredCities: null,
            groupedCities: [
                {
                    label: 'Germany',
                    code: 'DE',
                    items: [
                        { label: 'Berlin', value: 'Berlin' },
                        { label: 'Frankfurt', value: 'Frankfurt' },
                        { label: 'Hamburg', value: 'Hamburg' },
                        { label: 'Munich', value: 'Munich' }
                    ]
                },
                {
                    label: 'USA',
                    code: 'US',
                    items: [
                        { label: 'Chicago', value: 'Chicago' },
                        { label: 'Los Angeles', value: 'Los Angeles' },
                        { label: 'New York', value: 'New York' },
                        { label: 'San Francisco', value: 'San Francisco' }
                    ]
                },
                {
                    label: 'Japan',
                    code: 'JP',
                    items: [
                        { label: 'Kyoto', value: 'Kyoto' },
                        { label: 'Osaka', value: 'Osaka' },
                        { label: 'Tokyo', value: 'Tokyo' },
                        { label: 'Yokohama', value: 'Yokohama' }
                    ]
                }
            ]
        };
    },
    methods: {
        search(event) {
            let query = event.query;
            let filteredCities = [];

            for (let country of this.groupedCities) {
                let filteredItems = FilterService.filter(country.items, ['label'], query, FilterMatchMode.CONTAINS);

                if (filteredItems && filteredItems.length) {
                    filteredCities.push({ ...country, ...{ items: filteredItems } });
                }
            }

            this.filteredCities = filteredCities;
        }
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <AutoComplete v-model="selectedCity" :suggestions="filteredCities" @complete="search" optionLabel="label" optionGroupLabel="label" optionGroupChildren="items" placeholder="Hint: type 'a'">
            <template #optiongroup="slotProps">
                <div class="flex items-center country-item">
                    <img :alt="slotProps.option.label" src="https://primefaces.org/cdn/primevue/images/flag/flag_placeholder.png" :class="\`flag flag-\${slotProps.option.code.toLowerCase()} mr-2\`" style="width: 18px" />
                    <div>{{ slotProps.option.label }}</div>
                </div>
            </template>
        </AutoComplete>
    </div>
</template>

<script setup>
import { ref } from "vue";
import { FilterMatchMode, FilterService } from '@diatonicvue/core/api';

const selectedCity = ref();
const filteredCities = ref();
const groupedCities = ref([
    {
        label: 'Germany',
        code: 'DE',
        items: [
            { label: 'Berlin', value: 'Berlin' },
            { label: 'Frankfurt', value: 'Frankfurt' },
            { label: 'Hamburg', value: 'Hamburg' },
            { label: 'Munich', value: 'Munich' }
        ]
    },
    {
        label: 'USA',
        code: 'US',
        items: [
            { label: 'Chicago', value: 'Chicago' },
            { label: 'Los Angeles', value: 'Los Angeles' },
            { label: 'New York', value: 'New York' },
            { label: 'San Francisco', value: 'San Francisco' }
        ]
    },
    {
        label: 'Japan',
        code: 'JP',
        items: [
            { label: 'Kyoto', value: 'Kyoto' },
            { label: 'Osaka', value: 'Osaka' },
            { label: 'Tokyo', value: 'Tokyo' },
            { label: 'Yokohama', value: 'Yokohama' }
        ]
    }
]);

const search = (event) => {
    let query = event.query;
    let newFilteredCities = [];

    for (let country of groupedCities.value) {
        let filteredItems = FilterService.filter(country.items, ['label'], query, FilterMatchMode.CONTAINS);
        if (filteredItems && filteredItems.length) {
            newFilteredCities.push({...country, ...{items: filteredItems}});
        }
    }

    filteredCities.value = newFilteredCities;

}
<\/script>
`,
})

function search(event: AutoCompleteCompleteEvent) {
  const query = event.query
  const newFilteredCities = []
  for (const country of groupedCities.value) {
    const filteredItems = FilterService.filter(country.items, ['label'], query, FilterMatchMode.CONTAINS)
    if (filteredItems && filteredItems.length) {
      newFilteredCities.push({
        ...country,
        ...{
          items: filteredItems,
        },
      })
    }
  }
  filteredCities.value = newFilteredCities
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Option groups are specified with the <i>optionGroupLabel</i> and <i>optionGroupChildren</i> properties.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <AutoComplete v-model="selectedCity" :suggestions="filteredCities" option-label="label" option-group-label="label" option-group-children="items" placeholder="Hint: type 'a'" @complete="search">
      <template #optiongroup="slotProps">
        <div class="flex items-center country-item">
          <img :alt="slotProps.option.label" src="https://primefaces.org/cdn/primevue/images/flag/flag_placeholder.png" :class="`flag flag-${slotProps.option.code.toLowerCase()} mr-2`" style="width: 18px">
          <div>{{ slotProps.option.label }}</div>
        </div>
      </template>
    </AutoComplete>
  </div>
  <DocSectionCode :code="code" />
</template>
