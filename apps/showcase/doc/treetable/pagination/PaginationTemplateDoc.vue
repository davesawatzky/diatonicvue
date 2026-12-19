<script setup lang="ts">
import type { TreeNode } from 'diatonicvue/treenode'
import { ref } from 'vue'

const nodes = ref<TreeNode[]>([])
const code = ref({
  basic: `
<TreeTable
    :value="nodes"
    :paginator="true"
    :rows="5"
    :rowsPerPageOptions="[5, 10, 25, 50]"
    paginatorTemplate="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
    currentPageReportTemplate="{first} to {last} of {totalRecords}"
    tableStyle="min-width: 50rem"
>
    <template #paginatorstart>
        <Button type="button" icon="di di-refresh" text />
    </template>
    <Column field="name" header="Name" expander style="width: 34%"></Column>
    <Column field="size" header="Size" style="width: 33%"></Column>
    <Column field="type" header="Type" style="width: 33%"></Column>
    <template #paginatorend>
        <Button type="button" icon="di di-download" text />
    </template>
</TreeTable>
`,
  options: `
<template>
    <div class="card">
        <TreeTable
            :value="nodes"
            :paginator="true"
            :rows="5"
            :rowsPerPageOptions="[5, 10, 25, 50]"
            paginatorTemplate="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
            currentPageReportTemplate="{first} to {last} of {totalRecords}"
            tableStyle="min-width: 50rem"
        >
            <template #paginatorstart>
                <Button type="button" icon="di di-refresh" text />
            </template>
            <Column field="name" header="Name" expander style="width: 34%"></Column>
            <Column field="size" header="Size" style="width: 33%"></Column>
            <Column field="type" header="Type" style="width: 33%"></Column>
            <template #paginatorend>
                <Button type="button" icon="di di-download" text />
            </template>
        </TreeTable>
    </div>
</template>

<script>
export default {
    data() {
        return {
            nodes: null,
        }
    },
    created() {
        let files = [];

        for (let i = 0; i < 50; i++) {
            let node = {
                key: i,
                data: {
                    name: 'Item ' + i,
                    size: Math.floor(Math.random() * 1000) + 1 + 'kb',
                    type: 'Type ' + i
                },
                children: [
                    {
                        key: i + ' - 0',
                        data: {
                            name: 'Item ' + i + ' - 0',
                            size: Math.floor(Math.random() * 1000) + 1 + 'kb',
                            type: 'Type ' + i
                        }
                    }
                ]
            };

            files.push(node);
        }

        this.nodes = files;
    }
}
<\/script>
`,
  composition: `
<template>
    <div class="card">
        <TreeTable
            :value="nodes"
            :paginator="true"
            :rows="5"
            :rowsPerPageOptions="[5, 10, 25, 50]"
            paginatorTemplate="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
            currentPageReportTemplate="{first} to {last} of {totalRecords}"
            tableStyle="min-width: 50rem"
        >
            <template #paginatorstart>
                <Button type="button" icon="di di-refresh" text />
            </template>
            <Column field="name" header="Name" expander style="width: 34%"></Column>
            <Column field="size" header="Size" style="width: 33%"></Column>
            <Column field="type" header="Type" style="width: 33%"></Column>
            <template #paginatorend>
                <Button type="button" icon="di di-download" text />
            </template>
        </TreeTable>
    </div>
</template>

<script setup>
import { ref } from 'vue';

const nodes = ref();

let files = [];
for (let i = 0; i < 50; i++) {
    let node = {
        key: i,
        data: {
            name: 'Item ' + i,
            size: Math.floor(Math.random() * 1000) + 1 + 'kb',
            type: 'Type ' + i
        },
        children: [
            {
                key: i + ' - 0',
                data: {
                    name: 'Item ' + i + ' - 0',
                    size: Math.floor(Math.random() * 1000) + 1 + 'kb',
                    type: 'Type ' + i
                }
            }
        ]
    };

    files.push(node);
}

nodes.value = files;

<\/script>
`,
})

function loadDemoData() {
  const files = []
  for (let i = 0; i < 50; i++) {
    const node = {
      key: String(i),
      data: {
        name: `Item ${i}`,
        size: `${Math.floor(Math.random() * 1000) + 1}kb`,
        type: `Type ${i}`,
      },
      children: [
        {
          key: `${i} - 0`,
          data: {
            name: `Item ${i} - 0`,
            size: `${Math.floor(Math.random() * 1000) + 1}kb`,
            type: `Type ${i}`,
          },
        },
      ],
    }
    files.push(node)
  }
  nodes.value = files
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      Paginator UI is customized using the <i>paginatorTemplate</i> property. Each element can also be customized further with your own UI to replace the default one, refer to the
      <DiatonicVueNuxtLink to="/paginator">
        Paginator
      </DiatonicVueNuxtLink> component for more information about the advanced customization options.
    </p>
  </DocSectionText>
  <DeferredDemo @load="loadDemoData">
    <div class="card">
      <TreeTable
        :value="nodes"
        :paginator="true"
        :rows="5"
        :rows-per-page-options="[5, 10, 25, 50]"
        paginator-template="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
        current-page-report-template="{first} to {last} of {totalRecords}"
        table-style="min-width: 50rem"
      >
        <template #paginatorstart>
          <Button type="button" icon="di di-refresh" text />
        </template>
        <Column field="name" header="Name" expander style="width: 34%" />
        <Column field="size" header="Size" style="width: 33%" />
        <Column field="type" header="Type" style="width: 33%" />
        <template #paginatorend>
          <Button type="button" icon="di di-download" text />
        </template>
      </TreeTable>
    </div>
  </DeferredDemo>
  <DocSectionCode :code="code" />
</template>
