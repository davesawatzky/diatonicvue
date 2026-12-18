<script setup lang="ts">
import { ref } from 'vue'

const nodes = ref([
  {
    key: '0',
    label: '.github',
    data: '.github folder',
    icon: 'di di-fw di-folder',
    children: [
      {
        key: '0-0',
        label: 'workflows',
        data: 'workflows folder',
        icon: 'di di-fw di-folder',
        children: [
          {
            key: '0-0-0',
            label: 'node.js.yml',
            data: 'node.js.yml file',
            icon: 'di di-fw di-file',
          },
        ],
      },
    ],
  },
  {
    key: '1',
    label: '.vscode',
    data: '.vscode folder',
    icon: 'di di-fw di-folder',
    children: [
      {
        key: '1-0',
        label: 'extensions.json',
        data: 'extensions.json file',
        icon: 'di di-fw di-file',
      },
    ],
  },
  {
    key: '2',
    label: 'public',
    data: 'public folder',
    icon: 'di di-fw di-folder',
    children: [
      {
        key: '2-0',
        label: 'vite.svg',
        data: 'vite.svg file',
        icon: 'di di-fw di-file',
      },
    ],
  },
  {
    key: '3',
    label: 'src',
    data: 'src folder',
    icon: 'di di-fw di-folder',
    children: [
      {
        key: '3-0',
        label: 'assets',
        data: 'assets folder',
        icon: 'di di-fw di-folder',
        children: [
          {
            key: '3-0-0',
            label: 'vue.svg',
            data: 'vue.svg file',
            icon: 'di di-fw di-file',
          },
        ],
      },
      {
        key: '3-1',
        label: 'components',
        data: 'components folder',
        icon: 'di di-fw di-folder',
        children: [
          {
            key: '3-1-0',
            label: 'HelloWorld.vue',
            data: 'HelloWorld.vue file',
            icon: 'di di-fw di-file',
          },
        ],
      },
      {
        key: '3-2',
        label: 'App.vue',
        data: 'App.vue file',
        icon: 'di di-fw di-file',
      },
      {
        key: '3-3',
        label: 'main.js',
        data: 'main.js file',
        icon: 'di di-fw di-file',
      },
      {
        key: '3-4',
        label: 'style.css',
        data: 'style.css file',
        icon: 'di di-fw di-file',
      },
    ],
  },
  {
    key: '4',
    label: 'index.html',
    data: 'index.html file',
    icon: 'di di-fw di-file',
  },
  {
    key: '5',
    label: 'package.json',
    data: 'package.json file',
    icon: 'di di-fw di-file',
  },
  {
    key: '6',
    label: 'vite.config.js',
    data: 'vite.config.js file',
    icon: 'di di-fw di-file',
  },
])
const code = ref({
  basic: `
<Tree v-model:value="nodes" draggableNodes droppableNodes></Tree>
`,
  options: `
<template>
    <div class="card">
        <Tree v-model:value="nodes" class="w-full md:w-[30rem]" draggableNodes droppableNodes></Tree>
    </div>
</template>

<script>
export default {
    data() {
        return {
            nodes: [
                {
                    key: '0',
                    label: '.github',
                    data: '.github folder',
                    icon: 'di di-fw di-folder',
                    children: [
                        {
                            key: '0-0',
                            label: 'workflows',
                            data: 'workflows folder',
                            icon: 'di di-fw di-folder',
                            children: [
                                {
                                    key: '0-0-0',
                                    label: 'node.js.yml',
                                    data: 'node.js.yml file',
                                    icon: 'di di-fw di-file'
                                }
                            ]
                        }
                    ]
                },
                {
                    key: '1',
                    label: '.vscode',
                    data: '.vscode folder',
                    icon: 'di di-fw di-folder',
                    children: [
                        {
                            key: '1-0',
                            label: 'extensions.json',
                            data: 'extensions.json file',
                            icon: 'di di-fw di-file'
                        }
                    ]
                },
                {
                    key: '2',
                    label: 'public',
                    data: 'public folder',
                    icon: 'di di-fw di-folder',
                    children: [
                        {
                            key: '2-0',
                            label: 'vite.svg',
                            data: 'vite.svg file',
                            icon: 'di di-fw di-file'
                        }
                    ]
                },
                {
                    key: '3',
                    label: 'src',
                    data: 'src folder',
                    icon: 'di di-fw di-folder',
                    children: [
                        {
                            key: '3-0',
                            label: 'assets',
                            data: 'assets folder',
                            icon: 'di di-fw di-folder',
                            children: [
                                {
                                    key: '3-0-0',
                                    label: 'vue.svg',
                                    data: 'vue.svg file',
                                    icon: 'di di-fw di-file'
                                }
                            ]
                        },
                        {
                            key: '3-1',
                            label: 'components',
                            data: 'components folder',
                            icon: 'di di-fw di-folder',
                            children: [
                                {
                                    key: '3-1-0',
                                    label: 'HelloWorld.vue',
                                    data: 'HelloWorld.vue file',
                                    icon: 'di di-fw di-file'
                                }
                            ]
                        },
                        {
                            key: '3-2',
                            label: 'App.vue',
                            data: 'App.vue file',
                            icon: 'di di-fw di-file'
                        },
                        {
                            key: '3-3',
                            label: 'main.js',
                            data: 'main.js file',
                            icon: 'di di-fw di-file'
                        },
                        {
                            key: '3-4',
                            label: 'style.css',
                            data: 'style.css file',
                            icon: 'di di-fw di-file'
                        }
                    ]
                },
                {
                    key: '4',
                    label: 'index.html',
                    data: 'index.html file',
                    icon: 'di di-fw di-file'
                },
                {
                    key: '5',
                    label: 'package.json',
                    data: 'package.json file',
                    icon: 'di di-fw di-file'
                },
                {
                    key: '6',
                    label: 'vite.config.js',
                    data: 'vite.config.js file',
                    icon: 'di di-fw di-file'
                }
            ]
        };
    }
}
<\/script>
`,
  composition: `
<template>
    <div class="card">
        <Tree v-model:value="nodes" class="w-full md:w-[30rem]" draggableNodes droppableNodes></Tree>
    </div>
</template>

<script setup>
import { ref } from 'vue';

const nodes = ref([
    {
        key: '0',
        label: '.github',
        data: '.github folder',
        icon: 'di di-fw di-folder',
        children: [
            {
                key: '0-0',
                label: 'workflows',
                data: 'workflows folder',
                icon: 'di di-fw di-folder',
                children: [
                    {
                        key: '0-0-0',
                        label: 'node.js.yml',
                        data: 'node.js.yml file',
                        icon: 'di di-fw di-file'
                    }
                ]
            }
        ]
    },
    {
        key: '1',
        label: '.vscode',
        data: '.vscode folder',
        icon: 'di di-fw di-folder',
        children: [
            {
                key: '1-0',
                label: 'extensions.json',
                data: 'extensions.json file',
                icon: 'di di-fw di-file'
            }
        ]
    },
    {
        key: '2',
        label: 'public',
        data: 'public folder',
        icon: 'di di-fw di-folder',
        children: [
            {
                key: '2-0',
                label: 'vite.svg',
                data: 'vite.svg file',
                icon: 'di di-fw di-file'
            }
        ]
    },
    {
        key: '3',
        label: 'src',
        data: 'src folder',
        icon: 'di di-fw di-folder',
        children: [
            {
                key: '3-0',
                label: 'assets',
                data: 'assets folder',
                icon: 'di di-fw di-folder',
                children: [
                    {
                        key: '3-0-0',
                        label: 'vue.svg',
                        data: 'vue.svg file',
                        icon: 'di di-fw di-file'
                    }
                ]
            },
            {
                key: '3-1',
                label: 'components',
                data: 'components folder',
                icon: 'di di-fw di-folder',
                children: [
                    {
                        key: '3-1-0',
                        label: 'HelloWorld.vue',
                        data: 'HelloWorld.vue file',
                        icon: 'di di-fw di-file'
                    }
                ]
            },
            {
                key: '3-2',
                label: 'App.vue',
                data: 'App.vue file',
                icon: 'di di-fw di-file'
            },
            {
                key: '3-3',
                label: 'main.js',
                data: 'main.js file',
                icon: 'di di-fw di-file'
            },
            {
                key: '3-4',
                label: 'style.css',
                data: 'style.css file',
                icon: 'di di-fw di-file'
            }
        ]
    },
    {
        key: '4',
        label: 'index.html',
        data: 'index.html file',
        icon: 'di di-fw di-file'
    },
    {
        key: '5',
        label: 'package.json',
        data: 'package.json file',
        icon: 'di di-fw di-file'
    },
    {
        key: '6',
        label: 'vite.config.js',
        data: 'vite.config.js file',
        icon: 'di di-fw di-file'
    }
]);
<\/script>
`,
  data: `
[
    {
        key: '0',
        label: '.github',
        data: '.github folder',
        icon: 'di di-fw di-folder',
        children: [
            {
                key: '0-0',
                label: 'workflows',
                data: 'workflows folder',
                icon: 'di di-fw di-folder',
                children: [
                    {
                        key: '0-0-0',
                        label: 'node.js.yml',
                        data: 'node.js.yml file',
                        icon: 'di di-fw di-file'
                    }
                ]
            }
        ]
    },
    {
        key: '1',
        label: '.vscode',
        data: '.vscode folder',
        icon: 'di di-fw di-folder',
        children: [
            {
                key: '1-0',
                label: 'extensions.json',
                data: 'extensions.json file',
                icon: 'di di-fw di-file'
            }
        ]
    },
    {
        key: '2',
        label: 'public',
        data: 'public folder',
        icon: 'di di-fw di-folder',
        children: [
            {
                key: '2-0',
                label: 'vite.svg',
                data: 'vite.svg file',
                icon: 'di di-fw di-file'
            }
        ]
    },
    {
        key: '3',
        label: 'src',
        data: 'src folder',
        icon: 'di di-fw di-folder',
        children: [
            {
                key: '3-0',
                label: 'assets',
                data: 'assets folder',
                icon: 'di di-fw di-folder',
                children: [
                    {
                        key: '3-0-0',
                        label: 'vue.svg',
                        data: 'vue.svg file',
                        icon: 'di di-fw di-file'
                    }
                ]
            },
            {
                key: '3-1',
                label: 'components',
                data: 'components folder',
                icon: 'di di-fw di-folder',
                children: [
                    {
                        key: '3-1-0',
                        label: 'HelloWorld.vue',
                        data: 'HelloWorld.vue file',
                        icon: 'di di-fw di-file'
                    }
                ]
            },
            {
                key: '3-2',
                label: 'App.vue',
                data: 'App.vue file',
                icon: 'di di-fw di-file'
            },
            {
                key: '3-3',
                label: 'main.js',
                data: 'main.js file',
                icon: 'di di-fw di-file'
            },
            {
                key: '3-4',
                label: 'style.css',
                data: 'style.css file',
                icon: 'di di-fw di-file'
            }
        ]
    },
    {
        key: '4',
        label: 'index.html',
        data: 'index.html file',
        icon: 'di di-fw di-file'
    },
    {
        key: '5',
        label: 'package.json',
        data: 'package.json file',
        icon: 'di di-fw di-file'
    },
    {
        key: '6',
        label: 'vite.config.js',
        data: 'vite.config.js file',
        icon: 'di di-fw di-file'
    }
]`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      Drag&Drop based reordering is enabled by adding the <i>draggableNodes</i> and <i>droppableNodes</i> properties and definining a two-way model binding to the <i>value</i> option. The optional <i>@node-drop</i> event is available to get
      notified about the new tree state.
    </p>
  </DocSectionText>
  <div class="card">
    <Tree v-model:value="nodes" class="w-full md:w-[30rem]" draggable-nodes droppable-nodes />
  </div>
  <DocSectionCode :code="code" v-bind="$attrs" />
</template>
