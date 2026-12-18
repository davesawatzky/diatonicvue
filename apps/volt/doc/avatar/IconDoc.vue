<script setup lang="ts">
import { ref } from 'vue'
import Avatar from '@/volt/Avatar.vue'
import OverlayBadge from '@/volt/OverlayBadge.vue'

const code = ref(`
<template>
    <div class="card">
        <div class="flex flex-wrap gap-8">
            <div class="flex-auto">
                <h5>Icon</h5>
                <Avatar icon="di di-user" class="mr-2" size="xlarge" />
                <Avatar icon="di di-user" class="mr-2" size="large" style="background-color: #ece9fc; color: #2a1261" />
                <Avatar icon="di di-user" style="background-color: #dee9fc; color: #1a2551" />
            </div>

            <div class="flex-auto">
                <h5>Circle</h5>
                <Avatar icon="di di-user" class="mr-2" size="xlarge" shape="circle" />
                <Avatar icon="di di-user" class="mr-2" size="large" style="background-color: #ece9fc; color: #2a1261" shape="circle" />
                <Avatar icon="di di-user" style="background-color: #dee9fc; color: #1a2551" shape="circle" />
            </div>

            <div class="flex-auto">
                <h5>Badge</h5>
                <OverlayBadge value="4" severity="danger">
                    <Avatar icon="di di-user" size="xlarge" />
                </OverlayBadge>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import Avatar from '@/volt/Avatar.vue';
import OverlayBadge from '@/volt/OverlayBadge.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>A font icon is displayed as an Avatar with the <i>icon</i> property.</p>
  </DocSectionText>
  <div class="card">
    <div class="flex flex-wrap gap-8">
      <div class="flex-auto">
        <h5>Icon</h5>
        <Avatar icon="di di-user" class="mr-2" size="xlarge" />
        <Avatar icon="di di-user" class="mr-2" size="large" style="background-color: #ece9fc; color: #2a1261" />
        <Avatar icon="di di-user" style="background-color: #dee9fc; color: #1a2551" />
      </div>

      <div class="flex-auto">
        <h5>Circle</h5>
        <Avatar icon="di di-user" class="mr-2" size="xlarge" shape="circle" />
        <Avatar icon="di di-user" class="mr-2" size="large" style="background-color: #ece9fc; color: #2a1261" shape="circle" />
        <Avatar icon="di di-user" style="background-color: #dee9fc; color: #1a2551" shape="circle" />
      </div>

      <div class="flex-auto">
        <h5>Badge</h5>
        <OverlayBadge value="4" severity="danger">
          <Avatar icon="di di-user" size="xlarge" />
        </OverlayBadge>
      </div>
    </div>
  </div>
  <DocSectionCode :code="code" />
</template>
