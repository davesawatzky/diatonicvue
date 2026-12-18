<script setup lang="ts">
import { ref } from 'vue'

const home = ref({
  icon: 'di di-home',
})
const items = ref([
  {
    icon: 'di di-sitemap',
  },
  {
    icon: 'di di-book',
  },
  {
    icon: 'di di-wallet',
  },
  {
    icon: 'di di-shopping-bag',
  },
  {
    icon: 'di di-calculator',
  },
])
const code = ref({
  basic: `
<Breadcrumb :home="home" :model="items">
    <template #item="{ item }">
        <a class="cursor-pointer" :href="item.url">
            <span :class="item.icon"></span>
        </a>
    </template>
    <template #separator> / </template>
</Breadcrumb>
`,
  options: `
<template>
    <div class="card flex justify-center">
        <Breadcrumb :home="home" :model="items">
            <template #item="{ item }">
                <a class="cursor-pointer" :href="item.url">
                    <span :class="item.icon"></span>
                </a>
            </template>
            <template #separator> / </template>
        </Breadcrumb>
    </div>
</template>

<script>
export default {
    data() {
        return {
            home: { icon: 'di di-home' },
            items: [{ icon: 'di di-sitemap' }, { icon: 'di di-book' }, { icon: 'di di-wallet' }, { icon: 'di di-shopping-bag' }, { icon: 'di di-calculator' }]
        }
    }
}
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <Breadcrumb :home="home" :model="items">
            <template #item="{ item }">
                <a class="cursor-pointer" :href="item.url">
                    <span :class="item.icon"></span>
                </a>
            </template>
            <template #separator> / </template>
        </Breadcrumb>
    </div>
</template>

<script setup>
import { ref } from "vue";

const home = ref({ icon: 'di di-home' });
const items = ref([{ icon: 'di di-sitemap' }, { icon: 'di di-book' }, { icon: 'di di-wallet' }, { icon: 'di di-shopping-bag' }, { icon: 'di di-calculator' }]);
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Custom content can be placed inside the items using the <i>item</i> template. The divider between the items has its own <i>separator</i> template.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Breadcrumb :home="home" :model="items">
      <template #item="{ item }">
        <a class="cursor-pointer" :href="item.url">
          <span :class="item.icon" />
        </a>
      </template>
      <template #separator>
        /
      </template>
    </Breadcrumb>
  </div>
  <DocSectionCode :code="code" />
</template>
