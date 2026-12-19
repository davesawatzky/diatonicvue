<script setup lang="ts">
import { ref } from 'vue'

const value1 = ref([
  {
    key: '0-0',
    label: '.github',
    data: '.github folder',
    icon: 'di di-fw di-folder',
    children: [
      {
        key: '0-0-0',
        label: 'workflows',
        data: 'workflows folder',
        icon: 'di di-fw di-folder',
        children: [
          {
            key: '0-0-0-0',
            label: 'node.js.yml',
            data: 'node.js.yml file',
            icon: 'di di-fw di-file',
          },
        ],
      },
    ],
  },
  {
    key: '0-1',
    label: '.vscode',
    data: '.vscode folder',
    icon: 'di di-fw di-folder',
    children: [
      {
        key: '0-1-0',
        label: 'extensions.json',
        data: 'extensions.json file',
        icon: 'di di-fw di-file',
      },
    ],
  },
  {
    key: '0-2',
    label: 'public',
    data: 'public folder',
    icon: 'di di-fw di-folder',
    children: [
      {
        key: '0-2-0',
        label: 'vite.svg',
        data: 'vite.svg file',
        icon: 'di di-fw di-file',
      },
    ],
  },
  {
    key: '0-3',
    label: 'src',
    data: 'src folder',
    icon: 'di di-fw di-folder',
    children: [
      {
        key: '0-3-0',
        label: 'assets',
        data: 'assets folder',
        icon: 'di di-fw di-folder',
        children: [
          {
            key: '0-3-0-0',
            label: 'vue.svg',
            data: 'vue.svg file',
            icon: 'di di-fw di-file',
          },
        ],
      },
      {
        key: '0-3-1',
        label: 'components',
        data: 'components folder',
        icon: 'di di-fw di-folder',
        children: [
          {
            key: '0-3-1-0',
            label: 'HelloWorld.vue',
            data: 'HelloWorld.vue file',
            icon: 'di di-fw di-file',
          },
        ],
      },
      {
        key: '0-3-2',
        label: 'App.vue',
        data: 'App.vue file',
        icon: 'di di-fw di-file',
      },
      {
        key: '0-3-3',
        label: 'main.js',
        data: 'main.js file',
        icon: 'di di-fw di-file',
      },
      {
        key: '0-3-4',
        label: 'style.css',
        data: 'style.css file',
        icon: 'di di-fw di-file',
      },
    ],
  },
  {
    key: '0-4',
    label: 'index.html',
    data: 'index.html file',
    icon: 'di di-fw di-file',
  },
  {
    key: '0-5',
    label: 'package.json',
    data: 'package.json file',
    icon: 'di di-fw di-file',
  },
  {
    key: '0-6',
    label: 'vite.config.js',
    data: 'vite.config.js file',
    icon: 'di di-fw di-file',
  },
])
const value2 = ref([
  {
    key: '1-0',
    label: '/etc',
    icon: 'di di-fw di-folder',
  },
])
const value3 = ref([])
const code = ref({
  basic: `
<Tree v-model:value="value1" draggableNodes droppableNodes draggableScope="first" droppableScope="none" />
<Tree v-model:value="value2" draggableNodes droppableNodes draggableScope="second" droppableScope="first" />
<Tree v-model:value="value3" draggableNodes droppableNodes :droppableScope="['first', 'second']" />
`,
  options: `
<template>
    <div class="card flex flex-col md:flex-row gap-4">
        <Tree v-model:value="value1" class="flex-1 border border-surface rounded-lg" draggableNodes droppableNodes draggableScope="first" droppableScope="none">
            <template #empty> No Items Left </template>
        </Tree>
        <Tree v-model:value="value2" class="flex-1 border border-surface rounded-lg" draggableNodes droppableNodes draggableScope="second" droppableScope="first">
            <template #empty> Drag Nodes Here </template>
        </Tree>
        <Tree v-model:value="value3" class="flex-1 border border-surface rounded-lg" draggableNodes droppableNodes :droppableScope="['first', 'second']">
            <template #empty> Drag Nodes Here </template>
        </Tree>
    </div>
</template>

<script>
export default {
    data() {
        return {
            value1: [
                {
                    key: '0-0',
                    label: '.github',
                    data: '.github folder',
                    icon: 'di di-fw di-folder',
                    children: [
                        {
                            key: '0-0-0',
                            label: 'workflows',
                            data: 'workflows folder',
                            icon: 'di di-fw di-folder',
                            children: [
                                {
                                    key: '0-0-0-0',
                                    label: 'node.js.yml',
                                    data: 'node.js.yml file',
                                    icon: 'di di-fw di-file'
                                }
                            ]
                        }
                    ]
                },
                {
                    key: '0-1',
                    label: '.vscode',
                    data: '.vscode folder',
                    icon: 'di di-fw di-folder',
                    children: [
                        {
                            key: '0-1-0',
                            label: 'extensions.json',
                            data: 'extensions.json file',
                            icon: 'di di-fw di-file'
                        }
                    ]
                },
                {
                    key: '0-2',
                    label: 'public',
                    data: 'public folder',
                    icon: 'di di-fw di-folder',
                    children: [
                        {
                            key: '0-2-0',
                            label: 'vite.svg',
                            data: 'vite.svg file',
                            icon: 'di di-fw di-file'
                        }
                    ]
                },
                {
                    key: '0-3',
                    label: 'src',
                    data: 'src folder',
                    icon: 'di di-fw di-folder',
                    children: [
                        {
                            key: '0-3-0',
                            label: 'assets',
                            data: 'assets folder',
                            icon: 'di di-fw di-folder',
                            children: [
                                {
                                    key: '0-3-0-0',
                                    label: 'vue.svg',
                                    data: 'vue.svg file',
                                    icon: 'di di-fw di-file'
                                }
                            ]
                        },
                        {
                            key: '0-3-1',
                            label: 'components',
                            data: 'components folder',
                            icon: 'di di-fw di-folder',
                            children: [
                                {
                                    key: '0-3-1-0',
                                    label: 'HelloWorld.vue',
                                    data: 'HelloWorld.vue file',
                                    icon: 'di di-fw di-file'
                                }
                            ]
                        },
                        {
                            key: '0-3-2',
                            label: 'App.vue',
                            data: 'App.vue file',
                            icon: 'di di-fw di-file'
                        },
                        {
                            key: '0-3-3',
                            label: 'main.js',
                            data: 'main.js file',
                            icon: 'di di-fw di-file'
                        },
                        {
                            key: '0-3-4',
                            label: 'style.css',
                            data: 'style.css file',
                            icon: 'di di-fw di-file'
                        }
                    ]
                },
                {
                    key: '0-4',
                    label: 'index.html',
                    data: 'index.html file',
                    icon: 'di di-fw di-file'
                },
                {
                    key: '0-5',
                    label: 'package.json',
                    data: 'package.json file',
                    icon: 'di di-fw di-file'
                },
                {
                    key: '0-6',
                    label: 'vite.config.js',
                    data: 'vite.config.js file',
                    icon: 'di di-fw di-file'
                }
            ],
            value2: [
                {
                    key: '1-0',
                    label: '/etc',
                    icon: 'di di-fw di-folder'
                }
            ],
            value3: []
        };
    }
}
<\/script>
`,
  composition: `
<template>
    <div class="card flex flex-col md:flex-row gap-4">
        <Tree v-model:value="value1" class="flex-1 border border-surface rounded-lg" draggableNodes droppableNodes draggableScope="first" droppableScope="none">
            <template #empty> No Items Left </template>
        </Tree>
        <Tree v-model:value="value2" class="flex-1 border border-surface rounded-lg" draggableNodes droppableNodes draggableScope="second" droppableScope="first">
            <template #empty> Drag Nodes Here </template>
        </Tree>
        <Tree v-model:value="value3" class="flex-1 border border-surface rounded-lg" draggableNodes droppableNodes :droppableScope="['first', 'second']">
            <template #empty> Drag Nodes Here </template>
        </Tree>
    </div>
</template>

<script setup>
import { ref } from 'vue';

const value1 = ref([
    {
        key: '0-0',
        label: '.github',
        data: '.github folder',
        icon: 'di di-fw di-folder',
        children: [
            {
                key: '0-0-0',
                label: 'workflows',
                data: 'workflows folder',
                icon: 'di di-fw di-folder',
                children: [
                    {
                        key: '0-0-0-0',
                        label: 'node.js.yml',
                        data: 'node.js.yml file',
                        icon: 'di di-fw di-file'
                    }
                ]
            }
        ]
    },
    {
        key: '0-1',
        label: '.vscode',
        data: '.vscode folder',
        icon: 'di di-fw di-folder',
        children: [
            {
                key: '0-1-0',
                label: 'extensions.json',
                data: 'extensions.json file',
                icon: 'di di-fw di-file'
            }
        ]
    },
    {
        key: '0-2',
        label: 'public',
        data: 'public folder',
        icon: 'di di-fw di-folder',
        children: [
            {
                key: '0-2-0',
                label: 'vite.svg',
                data: 'vite.svg file',
                icon: 'di di-fw di-file'
            }
        ]
    },
    {
        key: '0-3',
        label: 'src',
        data: 'src folder',
        icon: 'di di-fw di-folder',
        children: [
            {
                key: '0-3-0',
                label: 'assets',
                data: 'assets folder',
                icon: 'di di-fw di-folder',
                children: [
                    {
                        key: '0-3-0-0',
                        label: 'vue.svg',
                        data: 'vue.svg file',
                        icon: 'di di-fw di-file'
                    }
                ]
            },
            {
                key: '0-3-1',
                label: 'components',
                data: 'components folder',
                icon: 'di di-fw di-folder',
                children: [
                    {
                        key: '0-3-1-0',
                        label: 'HelloWorld.vue',
                        data: 'HelloWorld.vue file',
                        icon: 'di di-fw di-file'
                    }
                ]
            },
            {
                key: '0-3-2',
                label: 'App.vue',
                data: 'App.vue file',
                icon: 'di di-fw di-file'
            },
            {
                key: '0-3-3',
                label: 'main.js',
                data: 'main.js file',
                icon: 'di di-fw di-file'
            },
            {
                key: '0-3-4',
                label: 'style.css',
                data: 'style.css file',
                icon: 'di di-fw di-file'
            }
        ]
    },
    {
        key: '0-4',
        label: 'index.html',
        data: 'index.html file',
        icon: 'di di-fw di-file'
    },
    {
        key: '0-5',
        label: 'package.json',
        data: 'package.json file',
        icon: 'di di-fw di-file'
    },
    {
        key: '0-6',
        label: 'vite.config.js',
        data: 'vite.config.js file',
        icon: 'di di-fw di-file'
    }
]);

const value2 = ref([
    {
        key: '1-0',
        label: '/etc',
        icon: 'di di-fw di-folder'
    }
]);

const value3 = ref([]);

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
      Nodes can be transferred between multiple trees as well. The <i>draggableScope</i> and <i>droppableScope</i> properties defines keys to restrict the actions between trees. In this example, nodes can only be transferred from start to the
      end.
    </p>
  </DocSectionText>
  <div class="card flex flex-col md:flex-row gap-4">
    <Tree v-model:value="value1" class="flex-1 border border-surface rounded-lg" draggable-nodes droppable-nodes draggable-scope="first" droppable-scope="none">
      <template #empty>
        No Items Left
      </template>
    </Tree>
    <Tree v-model:value="value2" class="flex-1 border border-surface rounded-lg" draggable-nodes droppable-nodes draggable-scope="second" droppable-scope="first">
      <template #empty>
        Drag Nodes Here
      </template>
    </Tree>
    <Tree v-model:value="value3" class="flex-1 border border-surface rounded-lg" draggable-nodes droppable-nodes :droppable-scope="['first', 'second']">
      <template #empty>
        Drag Nodes Here
      </template>
    </Tree>
  </div>
  <DocSectionCode :code="code" v-bind="$attrs" />
</template>

<style scoped>
.p-tree-node-dragover {
    border: 1px dashed var(--p-primary-color);
}
</style>
