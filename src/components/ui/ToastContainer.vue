<script setup>
import { useUiStore } from '@/stores/ui'
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-vue-next'

const ui = useUiStore()

const icons = { success: CheckCircle, error: XCircle, warning: AlertCircle, info: Info }
const colors = {
  success: 'bg-white border-l-4 border-primary-500 text-gray-800',
  error: 'bg-white border-l-4 border-danger-500 text-gray-800',
  warning: 'bg-white border-l-4 border-warning-500 text-gray-800',
  info: 'bg-white border-l-4 border-info-500 text-gray-800',
}
const iconColors = { success: 'text-primary-500', error: 'text-danger-500', warning: 'text-warning-500', info: 'text-info-500' }
</script>

<template>
  <div class="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
    <TransitionGroup name="toast">
      <div
        v-for="toast in ui.toasts"
        :key="toast.id"
        :class="['flex items-start gap-3 p-4 rounded-xl shadow-lg', colors[toast.type]]"
      >
        <component :is="icons[toast.type]" :class="['w-5 h-5 flex-shrink-0 mt-0.5', iconColors[toast.type]]" />
        <p class="text-sm flex-1">{{ toast.message }}</p>
        <button @click="ui.removeToast(toast.id)" class="text-gray-400 hover:text-gray-600">
          <X class="w-4 h-4" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active { transition: all 0.3s ease; }
.toast-leave-active { transition: all 0.2s ease; }
.toast-enter-from { opacity: 0; transform: translateX(100%); }
.toast-leave-to { opacity: 0; transform: translateX(100%); }
</style>
