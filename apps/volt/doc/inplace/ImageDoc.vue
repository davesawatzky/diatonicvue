<script setup lang="ts">
import { ref } from 'vue'
import Inplace from '@/volt/Inplace.vue'

const code = ref(`
<template>
    <div class="card">
        <Inplace>
            <template #display>
                <span class="inline-flex items-center gap-2">
                    <span class="di di-image"></span>
                    <span>View Photo</span>
                </span>
            </template>
            <template #content>
                <img class="w-full sm:w-80 shadow-2xl" alt="Nature" src="https://picsum.photos/seed/nature-nature8/800/600" />
            </template>
        </Inplace>
    </div>
</template>

<script setup lang="ts">
import Inplace from '@/volt/Inplace.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Any content such as an image can be placed inside an Inplace.</p>
  </DocSectionText>
  <div class="card">
    <Inplace>
      <template #display>
        <span class="inline-flex items-center gap-2">
          <span class="di di-image" />
          <span>View Photo</span>
        </span>
      </template>
      <template #content>
        <img class="w-full sm:w-80 shadow-md rounded-2xl" alt="Nature" src="https://picsum.photos/seed/nature-nature8/800/600">
      </template>
    </Inplace>
  </div>
  <DocSectionCode :code="code" />
</template>
