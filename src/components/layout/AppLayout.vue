<script setup>
import { useUiStore } from '@/stores/ui'
import AppSidebar from './AppSidebar.vue'
import AppTopbar from './AppTopbar.vue'
import { RouterView } from 'vue-router'

const ui = useUiStore()
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <AppSidebar />
    <AppTopbar />
    <main :class="['pt-16 min-h-screen transition-all duration-300', ui.sidebarOpen ? 'pl-64' : 'pl-16']">
      <div class="p-6">
        <RouterView />
      </div>
    </main>
  </div>
</template>
