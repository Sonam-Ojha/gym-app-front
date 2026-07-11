<script setup>
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useRouter } from 'vue-router'
import { Menu, LogOut, Bell } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'

const auth = useAuthStore()
const ui = useUiStore()
const router = useRouter()
const toast = useToast()

async function handleLogout() {
  await auth.logout()
  toast.success('Logged out successfully.')
  router.push('/login')
}
</script>

<template>
  <header class="fixed top-0 right-0 left-0 z-20 h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4"
    :style="{ paddingLeft: `calc(${ui.sidebarOpen ? '16rem' : '4rem'} + 1rem)` }">
    <div class="flex items-center gap-3">
      <button @click="ui.toggleSidebar()" class="btn-ghost p-2 rounded-lg">
        <Menu class="w-5 h-5" />
      </button>
    </div>
    <div class="flex items-center gap-2">
      <button class="btn-ghost p-2 rounded-lg">
        <Bell class="w-5 h-5" />
      </button>
      <div class="flex items-center gap-2 ml-2">
        <div class="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold text-sm">
          {{ auth.user?.name?.[0]?.toUpperCase() }}
        </div>
        <span class="text-sm font-medium text-gray-700 hidden md:block">{{ auth.user?.name }}</span>
      </div>
      <button @click="handleLogout" class="btn-ghost p-2 rounded-lg text-gray-500 hover:text-danger-600">
        <LogOut class="w-5 h-5" />
      </button>
    </div>
  </header>
</template>
