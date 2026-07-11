<script setup>
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { RouterLink, useRoute } from 'vue-router'
import {
  LayoutDashboard, Users, CreditCard, Calendar, Dumbbell, Salad,
  TrendingUp, BarChart3, Settings, UserCheck, Menu, X, Activity, Bell
} from 'lucide-vue-next'

const auth = useAuthStore()
const ui = useUiStore()
const route = useRoute()

const nav = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: null },
  { label: 'Members', icon: Users, path: '/members', roles: ['super_admin', 'admin', 'receptionist'] },
  { label: 'Plans', icon: CreditCard, path: '/plans', roles: ['super_admin', 'admin'] },
  { label: 'Attendance', icon: Calendar, path: '/attendance', roles: ['super_admin', 'admin', 'receptionist', 'trainer'] },
  { label: 'QR Scanner', icon: Activity, path: '/attendance/scanner', roles: ['super_admin', 'admin', 'receptionist'] },
  { label: 'Billing', icon: CreditCard, path: '/billing', roles: ['super_admin', 'admin', 'receptionist'] },
  { label: 'Trainers', icon: UserCheck, path: '/trainers', roles: ['super_admin', 'admin'] },
  { label: 'Workouts', icon: Dumbbell, path: '/workouts', roles: ['super_admin', 'admin', 'trainer'] },
  { label: 'Diet Plans', icon: Salad, path: '/diet', roles: ['super_admin', 'admin', 'trainer'] },
  { label: 'Reports', icon: BarChart3, path: '/reports', roles: ['super_admin', 'admin'] },
  { label: 'Notifications', icon: Bell, path: '/notifications', roles: ['super_admin', 'admin'] },
  { label: 'Settings', icon: Settings, path: '/settings', roles: ['super_admin', 'admin'] },
]

const visible = nav.filter(item => !item.roles || item.roles.includes(auth.role))
const isActive = (path) => route.path === path || (path !== '/dashboard' && route.path.startsWith(path))
</script>

<template>
  <aside :class="['fixed left-0 top-0 h-full bg-white border-r border-gray-100 z-30 flex flex-col transition-all duration-300', ui.sidebarOpen ? 'w-64' : 'w-16']">
    <!-- Logo -->
    <div class="flex items-center gap-3 px-4 py-5 border-b border-gray-100 h-16">
      <div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
        <Dumbbell class="w-4 h-4 text-white" />
      </div>
      <span v-if="ui.sidebarOpen" class="font-bold text-gray-900 text-base truncate">FitZone Gym</span>
    </div>

    <!-- Nav -->
    <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-1">
      <RouterLink
        v-for="item in visible"
        :key="item.path"
        :to="item.path"
        :class="['sidebar-link', isActive(item.path) ? 'sidebar-link-active' : 'sidebar-link-inactive']"
        :title="!ui.sidebarOpen ? item.label : ''"
      >
        <component :is="item.icon" class="w-5 h-5 flex-shrink-0" />
        <span v-if="ui.sidebarOpen" class="truncate">{{ item.label }}</span>
      </RouterLink>
    </nav>

    <!-- User -->
    <div class="border-t border-gray-100 px-3 py-4">
      <div :class="['flex items-center gap-3', ui.sidebarOpen ? '' : 'justify-center']">
        <div class="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold text-sm flex-shrink-0">
          {{ auth.user?.name?.[0]?.toUpperCase() }}
        </div>
        <div v-if="ui.sidebarOpen" class="flex-1 min-w-0">
          <p class="text-sm font-medium text-gray-900 truncate">{{ auth.user?.name }}</p>
          <p class="text-xs text-gray-500 capitalize">{{ auth.user?.role?.replace('_', ' ') }}</p>
        </div>
      </div>
    </div>
  </aside>
</template>
