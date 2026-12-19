<script setup lang="ts">
import type { MenuItem } from 'diatonicvue/menuitem'
import type { TreeNode } from 'diatonicvue/treenode'
import type { Photo } from '@/service/PhotoService'
import TerminalService from 'diatonicvue/terminalservice'
import { useToast } from 'diatonicvue/usetoast'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { NodeService } from '@/service/NodeService'
import { PhotoService } from '@/service/PhotoService'

const toast = useToast()

const displayFinder = ref(false)
const displayTerminal = ref(false)
const displayPhotos = ref(false)
const images = ref<Photo[]>([])
const nodes = ref<TreeNode[]>([])
const items = ref([
  {
    label: 'Finder',
    icon: 'https://primefaces.org/cdn/primevue/images/dock/finder.svg',
    command: () => {
      displayFinder.value = true
    },
  },
  {
    label: 'Terminal',
    icon: 'https://primefaces.org/cdn/primevue/images/dock/terminal.svg',
    command: () => {
      displayTerminal.value = true
    },
  },
  {
    label: 'App Store',
    icon: 'https://primefaces.org/cdn/primevue/images/dock/appstore.svg',
    url: 'https://www.apple.com/app-store/',
  },
  {
    label: 'Safari',
    icon: 'https://primefaces.org/cdn/primevue/images/dock/safari.svg',
    command: () => {
      toast.add({
        severity: 'warn',
        summary: 'Safari has stopped working',
        group: 'tc',
        life: 3000,
      })
    },
  },
  {
    label: 'Photos',
    icon: 'https://primefaces.org/cdn/primevue/images/dock/photos.svg',
    command: () => {
      displayPhotos.value = true
    },
  },
  {
    label: 'GitHub',
    icon: 'https://primefaces.org/cdn/primevue/images/dock/github.svg',
    url: 'https://github.com/davesawatzky/diatonicvue',
  },
  {
    label: 'Trash',
    icon: 'https://primefaces.org/cdn/primevue/images/dock/trash.png',
    command: () => {
      toast.add({
        severity: 'info',
        summary: 'Trash is empty',
        life: 3000,
      })
    },
  },
])
const menubarItems = ref([
  {
    label: 'Finder',
    class: 'menubar-root',
  },
  {
    label: 'File',
    items: [
      {
        label: 'New',
        icon: 'di di-fw di-plus',
        items: [
          {
            label: 'Bookmark',
            icon: 'di di-fw di-bookmark',
          },
          {
            label: 'Video',
            icon: 'di di-fw di-video',
          },
        ],
      },
      {
        label: 'Delete',
        icon: 'di di-fw di-trash',
      },
      {
        separator: true,
      },
      {
        label: 'Export',
        icon: 'di di-fw di-external-link',
      },
    ],
  },
  {
    label: 'Edit',
    items: [
      {
        label: 'Left',
        icon: 'di di-fw di-align-left',
      },
      {
        label: 'Right',
        icon: 'di di-fw di-align-right',
      },
      {
        label: 'Center',
        icon: 'di di-fw di-align-center',
      },
      {
        label: 'Justify',
        icon: 'di di-fw di-align-justify',
      },
    ],
  },
  {
    label: 'Users',
    items: [
      {
        label: 'New',
        icon: 'di di-fw di-user-plus',
      },
      {
        label: 'Delete',
        icon: 'di di-fw di-user-minus',
      },
      {
        label: 'Search',
        icon: 'di di-fw di-users',
        items: [
          {
            label: 'Filter',
            icon: 'di di-fw di-filter',
            items: [
              {
                label: 'Print',
                icon: 'di di-fw di-print',
              },
            ],
          },
          {
            icon: 'di di-fw di-bars',
            label: 'List',
          },
        ],
      },
    ],
  },
  {
    label: 'Events',
    items: [
      {
        label: 'Edit',
        icon: 'di di-fw di-pencil',
        items: [
          {
            label: 'Save',
            icon: 'di di-fw di-calendar-plus',
          },
          {
            label: 'Delete',
            icon: 'di di-fw di-calendar-minus',
          },
        ],
      },
      {
        label: 'Archive',
        icon: 'di di-fw di-calendar-times',
        items: [
          {
            label: 'Remove',
            icon: 'di di-fw di-calendar-minus',
          },
        ],
      },
    ],
  },
  {
    label: 'Quit',
  },
])
const responsiveOptions = ref([
  {
    breakpoint: '1024px',
    numVisible: 3,
  },
  {
    breakpoint: '768px',
    numVisible: 2,
  },
  {
    breakpoint: '560px',
    numVisible: 1,
  },
])
const code = ref({
  basic: `
<Dock :model="items">
    <template #item="{ item }">
        <a v-tooltip.top="item.label" href="#" class="p-dock-item-link" @click="onDockItemClick($event, item)">
            <img :alt="item.label" :src="item.icon" style="width: 100%" />
        </a>
    </template>
</Dock>
`,
  options: `
<template>
    <div class="card dock-demo">
        <Toast position="top-center" group="tc" />
        <Menubar :model="menubarItems">
            <template #start>
                <i class="di di-apple px-2"></i>
            </template>
            <template #end>
                <i class="di di-video px-2" />
                <i class="di di-wifi px-2" />
                <i class="di di-volume-up px-2" />
                <span class="px-2">Fri 13:07</span>
                <i class="di di-search px-2" />
                <i class="di di-bars px-2" />
            </template>
        </Menubar>

        <div class="dock-window dock-advanced">
            <Dock :model="items">
                <template #item="{ item }">
                    <a v-tooltip.top="item.label" href="#" class="p-dock-item-link" @click="onDockItemClick($event, item)">
                        <img :alt="item.label" :src="item.icon" style="width: 100%" />
                    </a>
                </template>
            </Dock>

            <Dialog v-model:visible="displayTerminal" header="Terminal" :breakpoints="{ '960px': '50vw' }" :style="{ width: '40vw' }" :maximizable="true">
                <Terminal welcomeMessage="Welcome to DiatonicVue(cmd: 'date', 'greet {0}' and 'random')" prompt="diatonicvue $" />
            </Dialog>

            <Dialog v-model:visible="displayFinder" header="Finder" :breakpoints="{ '960px': '50vw' }" :style="{ width: '40vw' }" :maximizable="true">
                <Tree :value="nodes" />
            </Dialog>

            <Galleria v-model:visible="displayPhotos" :value="images" :responsiveOptions="responsiveOptions" :numVisible="2" containerStyle="width: 400px" :circular="true" :fullScreen="true" :showThumbnails="false" :showItemNavigators="true">
                <template #item="slotProps">
                    <img :src="slotProps.item.itemImageSrc" :alt="slotProps.item.alt" style="width: 100%" />
                </template>
            </Galleria>
        </div>
    </div>
</template>

<script>
import TerminalService from 'diatonicvue/terminalservice';
import { NodeService } from '@/service/NodeService';
import { PhotoService } from '@/service/PhotoService';

export default {
    data() {
        return {
            displayFinder: false,
            displayTerminal: false,
            displayPhotos: false,
            images: null,
            nodes: null,
            items: [
                {
                    label: 'Finder',
                    icon: 'https://primefaces.org/cdn/primevue/images/dock/finder.svg',
                    command: () => {
                        this.displayFinder = true;
                    }
                },
                {
                    label: 'Terminal',
                    icon: 'https://primefaces.org/cdn/primevue/images/dock/terminal.svg',
                    command: () => {
                        this.displayTerminal = true;
                    }
                },
                {
                    label: 'App Store',
                    icon: 'https://primefaces.org/cdn/primevue/images/dock/appstore.svg',
                    url: 'https://www.apple.com/app-store/'
                },
                {
                    label: 'Safari',
                    icon: 'https://primefaces.org/cdn/primevue/images/dock/safari.svg',
                    command: () => {
                        this.$toast.add({ severity: 'warn', summary: 'Safari has stopped working', group: 'tc', life: 3000 });
                    }
                },
                {
                    label: 'Photos',
                    icon: 'https://primefaces.org/cdn/primevue/images/dock/photos.svg',
                    command: () => {
                        this.displayPhotos = true;
                    }
                },
                {
                    label: 'GitHub',
                    icon: 'https://primefaces.org/cdn/primevue/images/dock/github.svg',
                    url: 'https://github.com/davesawatzky/diatonicvue'
                },
                {
                    label: 'Trash',
                    icon: 'https://primefaces.org/cdn/primevue/images/dock/trash.png',
                    command: () => {
                        this.$toast.add({ severity: 'info', summary: 'Trash is empty', life: 3000 });
                    }
                }
            ],
            menubarItems: [
                {
                    label: 'Finder',
                    class: 'menubar-root'
                },
                {
                    label: 'File',
                    items: [
                        {
                            label: 'New',
                            icon: 'di di-fw di-plus',
                            items: [
                                {
                                    label: 'Bookmark',
                                    icon: 'di di-fw di-bookmark'
                                },
                                {
                                    label: 'Video',
                                    icon: 'di di-fw di-video'
                                }
                            ]
                        },
                        {
                            label: 'Delete',
                            icon: 'di di-fw di-trash'
                        },
                        {
                            separator: true
                        },
                        {
                            label: 'Export',
                            icon: 'di di-fw di-external-link'
                        }
                    ]
                },
                {
                    label: 'Edit',
                    items: [
                        {
                            label: 'Left',
                            icon: 'di di-fw di-align-left'
                        },
                        {
                            label: 'Right',
                            icon: 'di di-fw di-align-right'
                        },
                        {
                            label: 'Center',
                            icon: 'di di-fw di-align-center'
                        },
                        {
                            label: 'Justify',
                            icon: 'di di-fw di-align-justify'
                        }
                    ]
                },
                {
                    label: 'Users',
                    items: [
                        {
                            label: 'New',
                            icon: 'di di-fw di-user-plus'
                        },
                        {
                            label: 'Delete',
                            icon: 'di di-fw di-user-minus'
                        },
                        {
                            label: 'Search',
                            icon: 'di di-fw di-users',
                            items: [
                                {
                                    label: 'Filter',
                                    icon: 'di di-fw di-filter',
                                    items: [
                                        {
                                            label: 'Print',
                                            icon: 'di di-fw di-print'
                                        }
                                    ]
                                },
                                {
                                    icon: 'di di-fw di-bars',
                                    label: 'List'
                                }
                            ]
                        }
                    ]
                },
                {
                    label: 'Events',
                    items: [
                        {
                            label: 'Edit',
                            icon: 'di di-fw di-pencil',
                            items: [
                                {
                                    label: 'Save',
                                    icon: 'di di-fw di-calendar-plus'
                                },
                                {
                                    label: 'Delete',
                                    icon: 'di di-fw di-calendar-minus'
                                }
                            ]
                        },
                        {
                            label: 'Archive',
                            icon: 'di di-fw di-calendar-times',
                            items: [
                                {
                                    label: 'Remove',
                                    icon: 'di di-fw di-calendar-minus'
                                }
                            ]
                        }
                    ]
                },
                {
                    label: 'Quit'
                }
            ],
            responsiveOptions: [
                {
                    breakpoint: '1024px',
                    numVisible: 3
                },
                {
                    breakpoint: '768px',
                    numVisible: 2
                },
                {
                    breakpoint: '560px',
                    numVisible: 1
                }
            ]
        };
    },
    mounted() {
        PhotoService.getImages().then((data) => (this.images = data));
        NodeService.getTreeNodes().then((data) => (this.nodes = data));
        TerminalService.on('command', this.commandHandler);
    },
    beforeUnmount() {
        TerminalService.off('command', this.commandHandler);
    },
    methods: {
        onDockItemClick(event, item) {
            if (item.command) {
                item.command();
            }

            event.preventDefault();
        },
        commandHandler(text) {
            let response;
            let argsIndex = text.indexOf(' ');
            let command = argsIndex !== -1 ? text.substring(0, argsIndex) : text;

            switch (command) {
                case 'date':
                    response = 'Today is ' + new Date().toDateString();
                    break;

                case 'greet':
                    response = 'Hola ' + text.substring(argsIndex + 1);
                    break;

                case 'random':
                    response = Math.floor(Math.random() * 100);
                    break;

                default:
                    response = 'Unknown command: ' + command;
            }

            TerminalService.emit('response', response);
        }
    }
};
<\/script>

<style scoped>
.dock-demo > .dock-window {
    width: 100%;
    height: 450px;
    position: relative;
    background-image: url("https://primefaces.org/cdn/primevue/images/dock/window.jpg");
    background-repeat: no-repeat;
    background-size: cover;
}

.dock-demo .p-menubar {
    padding: 0;
    border-radius: 0;
}
</style>
`,
  composition: `
<template>
    <div>
        <div class="card dock-demo">
            <Toast position="top-center" group="tc" />

            <Menubar :model="menubarItems">
                <template #start>
                    <i class="di di-apple px-2"></i>
                </template>
                <template #end>
                    <i class="di di-video px-2" />
                    <i class="di di-wifi px-2" />
                    <i class="di di-volume-up px-2" />
                    <span class="px-2">Fri 13:07</span>
                    <i class="di di-search px-2" />
                    <i class="di di-bars px-2" />
                </template>
            </Menubar>

            <div class="dock-window dock-advanced">
                <Dock :model="items">
                    <template #item="{ item }">
                        <a v-tooltip.top="item.label" href="#" class="p-dock-item-link" @click="onDockItemClick($event, item)">
                            <img :alt="item.label" :src="item.icon" style="width: 100%" />
                        </a>
                    </template>
                </Dock>

                <Dialog v-model:visible="displayTerminal" header="Terminal" :breakpoints="{ '960px': '50vw' }" :style="{ width: '40vw' }" :maximizable="true">
                    <Terminal welcomeMessage="Welcome to DiatonicVue(cmd: 'date', 'greet {0}' and 'random')" prompt="diatonicvue $" />
                </Dialog>

                <Dialog v-model:visible="displayFinder" header="Finder" :breakpoints="{ '960px': '50vw' }" :style="{ width: '40vw' }" :maximizable="true">
                    <Tree :value="nodes" />
                </Dialog>

                <Galleria v-model:visible="displayPhotos" :value="images" :responsiveOptions="responsiveOptions" :numVisible="2" containerStyle="width: 400px" :circular="true" :fullScreen="true" :showThumbnails="false" :showItemNavigators="true">
                    <template #item="slotProps">
                        <img :src="slotProps.item.itemImageSrc" :alt="slotProps.item.alt" style="width: 100%" />
                    </template>
                </Galleria>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useToast } from 'diatonicvue/usetoast';
import TerminalService from 'diatonicvue/terminalservice';
import { NodeService } from '@/service/NodeService';
import { PhotoService } from '@/service/PhotoService';

onMounted(() => {
    PhotoService.getImages().then(data => images.value = data);
    NodeService.getTreeNodes().then(data => nodes.value = data);
    TerminalService.on('command', commandHandler);
})

onBeforeUnmount(() => {
    TerminalService.off('command', commandHandler);
})

const displayFinder = ref(false);
const displayTerminal = ref(false);
const displayPhotos = ref(false);
const images = ref();
const nodes = ref();
const toast = useToast();
const items = ref([
    {
        label: 'Finder',
        icon: 'https://primefaces.org/cdn/primevue/images/dock/finder.svg',
        command: () => {
            this.displayFinder = true;
        }
    },
    {
        label: 'Terminal',
        icon: 'https://primefaces.org/cdn/primevue/images/dock/terminal.svg',
        command: () => {
            this.displayTerminal = true;
        }
    },
    {
        label: 'App Store',
        icon: 'https://primefaces.org/cdn/primevue/images/dock/appstore.svg',
        url: 'https://www.apple.com/app-store/'
    },
    {
        label: 'Safari',
        icon: 'https://primefaces.org/cdn/primevue/images/dock/safari.svg',
        command: () => {
            toast.add({ severity: 'warn', summary: 'Safari has stopped working', group: 'tc', life: 3000 });
        }
    },
    {
        label: 'Photos',
        icon: 'https://primefaces.org/cdn/primevue/images/dock/photos.svg',
        command: () => {
            this.displayPhotos = true;
        }
    },
    {
        label: 'GitHub',
        icon: 'https://primefaces.org/cdn/primevue/images/dock/github.svg',
        url: 'https://github.com/davesawatzky/diatonicvue'
    },
    {
        label: 'Trash',
        icon: 'https://primefaces.org/cdn/primevue/images/dock/trash.png',
        command: () => {
            toast.add({ severity: 'info', summary: 'Trash is empty', life: 3000 });
        }
    }
]);
const menubarItems = ref([
    {
        label: 'Finder',
        class: 'menubar-root'
    },
    {
        label: 'File',
        items: [
            {
                label: 'New',
                icon: 'di di-fw di-plus',
                items: [
                    {
                        label: 'Bookmark',
                        icon: 'di di-fw di-bookmark'
                    },
                    {
                        label: 'Video',
                        icon: 'di di-fw di-video'
                    },

                ]
            },
            {
                label: 'Delete',
                icon: 'di di-fw di-trash'
            },
            {
                separator: true
            },
            {
                label: 'Export',
                icon: 'di di-fw di-external-link'
            }
        ]
    },
    {
        label: 'Edit',
        items: [
            {
                label: 'Left',
                icon: 'di di-fw di-align-left'
            },
            {
                label: 'Right',
                icon: 'di di-fw di-align-right'
            },
            {
                label: 'Center',
                icon: 'di di-fw di-align-center'
            },
            {
                label: 'Justify',
                icon: 'di di-fw di-align-justify'
            },

        ]
    },
    {
        label: 'Users',
        items: [
            {
                label: 'New',
                icon: 'di di-fw di-user-plus',
            },
            {
                label: 'Delete',
                icon: 'di di-fw di-user-minus',

            },
            {
                label: 'Search',
                icon: 'di di-fw di-users',
                items: [
                    {
                        label: 'Filter',
                        icon: 'di di-fw di-filter',
                        items: [
                            {
                                label: 'Print',
                                icon: 'di di-fw di-print'
                            }
                        ]
                    },
                    {
                        icon: 'di di-fw di-bars',
                        label: 'List'
                    }
                ]
            }
        ]
    },
    {
        label: 'Events',
        items: [
            {
                label: 'Edit',
                icon: 'di di-fw di-pencil',
                items: [
                    {
                        label: 'Save',
                        icon: 'di di-fw di-calendar-plus'
                    },
                    {
                        label: 'Delete',
                        icon: 'di di-fw di-calendar-minus'
                    }
                ]
            },
            {
                label: 'Archive',
                icon: 'di di-fw di-calendar-times',
                items: [
                    {
                        label: 'Remove',
                        icon: 'di di-fw di-calendar-minus'
                    }
                ]
            }
        ]
    },
    {
        label: 'Quit'
    }
]);
const responsiveOptions = ref([
    {
        breakpoint: '1024px',
        numVisible: 3
    },
    {
        breakpoint: '768px',
        numVisible: 2
    },
    {
        breakpoint: '560px',
        numVisible: 1
    }
]);

const onDockItemClick = (event, item) => {
    if (item.command) {
        item.command();
    }

    event.preventDefault();
};

const commandHandler = (text) => {
    let response;
    let argsIndex = text.indexOf(' ');
    let command = argsIndex !== -1 ? text.substring(0, argsIndex) : text;

    switch(command) {
        case "date":
            response = 'Today is ' + new Date().toDateString();
            break;

        case "greet":
            response = 'Hola ' + text.substring(argsIndex + 1);
            break;

        case "random":
            response = Math.floor(Math.random() * 100);
            break;

        default:
            response = "Unknown command: " + command;
    }

    TerminalService.emit('response', response);
};
<\/script>

<style scoped>
.dock-demo > .dock-window {
    width: 100%;
    height: 450px;
    position: relative;
    background-image: url("https://primefaces.org/cdn/primevue/images/dock/window.jpg");
    background-repeat: no-repeat;
    background-size: cover;

}

.dock-demo .p-menubar {
    padding: 0;
    border-radius: 0;
}
</style>
`,
})

function onDockItemClick(event: Event, item: MenuItem) {
  if (item.command) {
    item.command({ originalEvent: event, item })
  }
  event.preventDefault()
}
function commandHandler(evt: unknown) {
  const text = String(evt ?? '')
  let response
  const argsIndex = text.indexOf(' ')
  const command = argsIndex !== -1
    ? text.substring(0, argsIndex)
    : text
  switch (command) {
    case 'date':
      response = `Today is ${new Date().toDateString()}`
      break
    case 'greet':
      response = `Hola ${text.substring(argsIndex + 1)}`
      break
    case 'random':
      response = Math.floor(Math.random() * 100)
      break
    default:
      response = `Unknown command: ${command}`
  }
  TerminalService.emit('response', response)
}

onMounted(() => {
  PhotoService.getImages().then(data => images.value = data)
  NodeService.getTreeNodes().then(data => nodes.value = data)
  TerminalService.on('command', commandHandler)
})
onBeforeUnmount(() => {
  TerminalService.off('command', commandHandler)
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>A mock desktop UI implemented with various components in addition to Dock.</p>
  </DocSectionText>
  <div class="card dock-demo">
    <Toast position="top-center" group="tc" />
    <Menubar :model="menubarItems">
      <template #start>
        <i class="di di-apple px-2" />
      </template>
      <template #end>
        <i class="di di-video px-2" />
        <i class="di di-wifi px-2" />
        <i class="di di-volume-up px-2" />
        <span class="px-2">Fri 13:07</span>
        <i class="di di-search px-2" />
        <i class="di di-bars px-2" />
      </template>
    </Menubar>

    <div class="dock-window dock-advanced">
      <Dock :model="items">
        <template #item="{ item }">
          <a v-tooltip.top="item.label" href="#" class="p-dock-item-link" @click="onDockItemClick($event, item)">
            <img :alt="String(item.label)" :src="item.icon" style="width: 100%">
          </a>
        </template>
      </Dock>

      <Dialog v-model:visible="displayTerminal" header="Terminal" :breakpoints="{ '960px': '50vw' }" :style="{ width: '40vw' }" :maximizable="true">
        <Terminal welcome-message="Welcome to DiatonicVue(cmd: 'date', 'greet {0}' and 'random')" prompt="diatonicvue $" />
      </Dialog>

      <Dialog v-model:visible="displayFinder" header="Finder" :breakpoints="{ '960px': '50vw' }" :style="{ width: '40vw' }" :maximizable="true">
        <Tree :value="nodes" />
      </Dialog>

      <Galleria v-model:visible="displayPhotos" :value="images" :responsive-options="responsiveOptions" :num-visible="2" container-style="width: 400px" :circular="true" :full-screen="true" :show-thumbnails="false" :show-item-navigators="true">
        <template #item="slotProps">
          <img :src="slotProps.item.itemImageSrc" :alt="slotProps.item.alt" style="width: 100%">
        </template>
      </Galleria>
    </div>
  </div>
  <DocSectionCode :code="code" :service="['PhotoService', 'NodeService']" />
</template>

<style scoped>
.dock-demo > .dock-window {
    width: 100%;
    height: 450px;
    position: relative;
    background-image: url('https://primefaces.org/cdn/primevue/images/dock/window.jpg');
    background-repeat: no-repeat;
    background-size: cover;
}

.dock-demo .p-menubar {
    padding: 0;
    border-radius: 0;
}
</style>
