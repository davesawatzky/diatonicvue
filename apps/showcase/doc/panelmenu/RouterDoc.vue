<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const items = ref([
  {
    label: 'Router',
    icon: 'di di-palette',
    items: [
      {
        label: 'Styled',
        icon: 'di di-eraser',
        route: '/theming/styled',
      },
      {
        label: 'Unstyled',
        icon: 'di di-heart',
        route: '/theming/unstyled',
      },
    ],
  },
  {
    label: 'Programmatic',
    icon: 'di di-link',
    command: () => {
      router.push('/introduction')
    },
  },
  {
    label: 'External',
    icon: 'di di-home',
    items: [
      {
        label: 'Vue.js',
        icon: 'di di-star',
        url: 'https://vuejs.org/',
      },
      {
        label: 'Vite.js',
        icon: 'di di-bookmark',
        url: 'https://vuejs.org/',
      },
    ],
  },
])
const code = ref({
  basic: `
<PanelMenu :model="items">
    <template #item="{ item }">
        <router-link v-if="item.route" v-slot="{ href, navigate }" :to="item.route" custom>
            <a v-ripple class="flex items-center cursor-pointer text-surface-700 dark:text-surface-0 px-4 py-2" :href="href" @click="navigate">
                <span :class="item.icon" />
                <span class="ml-2">{{ item.label }}</span>
            </a>
        </router-link>
        <a v-else v-ripple class="flex items-center cursor-pointer text-surface-700 dark:text-surface-0 px-4 py-2" :href="item.url" :target="item.target">
            <span :class="item.icon" />
            <span class="ml-2">{{ item.label }}</span>
            <span v-if="item.items" class="di di-angle-down text-primary ml-auto" />
        </a>
    </template>
</PanelMenu>
`,
  options: `
<template>
    <div class="card flex justify-center">
        <PanelMenu :model="items" class="w-full md:w-80">
            <template #item="{ item }">
                <router-link v-if="item.route" v-slot="{ href, navigate }" :to="item.route" custom>
                    <a v-ripple class="flex items-center cursor-pointer text-surface-700 dark:text-surface-0 px-4 py-2" :href="href" @click="navigate">
                        <span :class="item.icon" />
                        <span class="ml-2">{{ item.label }}</span>
                    </a>
                </router-link>
                <a v-else v-ripple class="flex items-center cursor-pointer text-surface-700 dark:text-surface-0 px-4 py-2" :href="item.url" :target="item.target">
                    <span :class="item.icon" />
                    <span class="ml-2">{{ item.label }}</span>
                    <span v-if="item.items" class="di di-angle-down text-primary ml-auto" />
                </a>
            </template>
        </PanelMenu>
    </div>
</template>

<script>
export default {
    data() {
        return {
            items: [
                {
                    label: 'Router',
                    icon: 'di di-palette',
                    items: [
                        {
                            label: 'Styled',
                            icon: 'di di-eraser',
                            route: '/theming/styled'
                        },
                        {
                            label: 'Unstyled',
                            icon: 'di di-heart',
                            route: '/theming/unstyled'
                        }
                    ]
                },
                {
                    label: 'Programmatic',
                    icon: 'di di-link',
                    command: () => {
                        this.$router.push('/introduction');
                    }
                },
                {
                    label: 'External',
                    icon: 'di di-home',
                    items: [
                        {
                            label: 'Vue.js',
                            icon: 'di di-star',
                            url: 'https://vuejs.org/'
                        },
                        {
                            label: 'Vite.js',
                            icon: 'di di-bookmark',
                            url: 'https://vuejs.org/'
                        }
                    ]
                }
            ]
        };
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <PanelMenu :model="items" class="w-full md:w-80">
            <template #item="{ item }">
                <router-link v-if="item.route" v-slot="{ href, navigate }" :to="item.route" custom>
                    <a v-ripple class="flex items-center cursor-pointer text-surface-700 dark:text-surface-0 px-4 py-2" :href="href" @click="navigate">
                        <span :class="item.icon" />
                        <span class="ml-2">{{ item.label }}</span>
                    </a>
                </router-link>
                <a v-else v-ripple class="flex items-center cursor-pointer text-surface-700 dark:text-surface-0 px-4 py-2" :href="item.url" :target="item.target">
                    <span :class="item.icon" />
                    <span class="ml-2">{{ item.label }}</span>
                    <span v-if="item.items" class="di di-angle-down text-primary ml-auto" />
                </a>
            </template>
        </PanelMenu>
    </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from 'vue-router';

const router = useRouter();

const items = ref([
    {
        label: 'Router',
        icon: 'di di-palette',
        items: [
            {
                label: 'Styled',
                icon: 'di di-eraser',
                route: '/theming/styled'
            },
            {
                label: 'Unstyled',
                icon: 'di di-heart',
                route: '/theming/unstyled'
            }
        ]
    },
    {
        label: 'Programmatic',
        icon: 'di di-link',
        command: () => {
            router.push('/introduction');
        }
    },
    {
        label: 'External',
        icon: 'di di-home',
        items: [
            {
                label: 'Vue.js',
                icon: 'di di-star',
                url: 'https://vuejs.org/'
            },
            {
                label: 'Vite.js',
                icon: 'di di-bookmark',
                url: 'https://vuejs.org/'
            }
        ]
    }
]);
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Items with navigation are defined with templating to be able to use a router link component, an external link or programmatic navigation.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <PanelMenu :model="items" class="w-full md:w-80">
      <template #item="{ item }">
        <router-link v-if="item.route" v-slot="{ href, navigate }" :to="item.route" custom>
          <a v-ripple class="flex items-center cursor-pointer text-surface-700 dark:text-surface-0 px-4 py-2" :href="href" @click="navigate">
            <span :class="item.icon" />
            <span class="ml-2">{{ item.label }}</span>
          </a>
        </router-link>
        <a v-else v-ripple class="flex items-center cursor-pointer text-surface-700 dark:text-surface-0 px-4 py-2" :href="item.url" :target="item.target">
          <span :class="item.icon" />
          <span class="ml-2">{{ item.label }}</span>
          <span v-if="item.items" class="di di-angle-down text-primary ml-auto" />
        </a>
      </template>
    </PanelMenu>
  </div>
  <DocSectionCode :code="code" hide-stack-blitz />
</template>
