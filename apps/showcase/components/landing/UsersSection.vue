<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useAppState } from '@/composables/useAppState'

const appState = useAppState()

const usersData = ref([
  'fox',
  'airbus',
  'mercedes',
  'ebay',
  'ford',
  'vw',
  'intel',
  'unicredit',
  'lufthansa',
  'nvidia',
  'verizon',
  'amex',
])
const users = ref<any>(null)

const colorScheme = computed(() => {
  return appState.darkTheme ? 'light' : 'dark'
})

function imgSrc(brand: any) {
  return `https://primefaces.org/cdn/primevue/images/landing/whouses/${brand}-${colorScheme.value}.svg`
}

onMounted(() => {
  users.value = [
    {
      slicedUsers: usersData.value.slice(0, 6),
      reverse: false,
    },
    {
      slicedUsers: usersData.value.slice(6),
      reverse: true,
    },
  ]
})
</script>

<template>
  <section class="landing-users py-20 px-4 lg:px-20">
    <div class="section-header">
      Who Uses
    </div>
    <p class="section-detail">
      PrimeTek libraries have reached over <span class="font-semibold animated-text relative whitespace-nowrap"> <span>400 Million Downloads </span> </span> on npm! Join the PrimeLand community and experience the difference yourself.
    </p>
    <div class="flex justify-center items-center mt-6">
      <span class="ml-2" />
    </div>
    <div v-for="(x, i) in users" :key="i" class="logo-section relative w-full md:w-8/12 mt-12 users-container">
      <div class="fade-left h-24 w-24 block absolute top-0 left-0 z-20" />
      <div class="marquee-wrapper overflow-hidden flex">
        <div v-for="i of [1, 2, 3]" :key="i" :class="`marquee${x.reverse ? ' marquee-reverse' : ''}`">
          <template v-for="user of x.slicedUsers" :key="user">
            <div class="w-full">
              <img :src="imgSrc(user)" :alt="`${user}-${colorScheme}`">
            </div>
          </template>
        </div>
      </div>
      <div class="fade-right h-24 w-24 block absolute top-0 right-0 z-20" />
    </div>
  </section>
</template>
