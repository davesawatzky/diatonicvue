<script setup lang="ts">
import { useRouter } from 'vue-router'
import Tag from '@/volt/Tag.vue'

const props = defineProps({
  root: {
    type: Boolean,
    default: true,
  },
  menu: {
    type: Object,
    default: null,
  },
})

const router = useRouter()

interface MenuItemEntry {
  to?: string
  children?: MenuItemEntry[]
}

function isActiveRootmenuItem(menuitem: MenuItemEntry) {
  return (
    menuitem.children
    && !menuitem.children.some(item => item.to === `/${(router.currentRoute.value?.name as string)?.replaceAll('-', '/')}` || (item.children && item.children.some(it => it.to === `/${router.currentRoute.value.name as string}`)))
  )
}
</script>

<template>
  <li v-for="(menuitem, index) in menu" :key="`_root${index}`">
    <button v-if="menuitem.children && root" v-styleclass="{ selector: '@next', enterFromClass: 'hidden', enterActiveClass: 'animate-slidedown', leaveToClass: 'hidden', leaveActiveClass: 'animate-slideup' }" type="button">
      <span class="menu-icon">
        <i :class="menuitem.icon" />
      </span>
      <span>{{ menuitem.name }}</span>
      <i class="menu-toggle-icon di di-angle-down" />
    </button>

    <a v-if="menuitem.href" :href="menuitem.href" target="_blank" rel="noopener noreferrer">
      <span v-if="menuitem.icon && root" class="menu-icon">
        <i :class="menuitem.icon" />
      </span>
      <span>{{ menuitem.name }}</span>
      <Tag v-if="menuitem.badge" :value="menuitem.badge" />
    </a>

    <DiatonicVueNuxtLink v-if="menuitem.to" :to="menuitem.to" :class="{ 'router-link-active': menuitem.to === $route.fullPath }">
      <span v-if="menuitem.icon && root" class="menu-icon">
        <i :class="menuitem.icon" />
      </span>
      <span>{{ menuitem.name }}</span>
      <Tag v-if="menuitem.badge" :value="menuitem.badge" />
    </DiatonicVueNuxtLink>

    <span v-if="!root && menuitem.children" class="menu-child-category">{{ menuitem.name }}</span>
    <div v-if="menuitem.children" :class="{ hidden: menuitem.children && root && isActiveRootmenuItem(menuitem) }">
      <ol>
        <AppMenuItem :root="false" :menu="menuitem.children" />
      </ol>
    </div>
  </li>
</template>
