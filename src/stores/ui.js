import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUiStore = defineStore('ui', () => {
  const sidebarOpen = ref(true)
  const toasts = ref([])
  let toastId = 0

  function toggleSidebar() { sidebarOpen.value = !sidebarOpen.value }

  function addToast(message, type = 'success', duration = 3500) {
    const id = ++toastId
    toasts.value.push({ id, message, type })
    setTimeout(() => removeToast(id), duration)
    return id
  }

  function removeToast(id) {
    const i = toasts.value.findIndex(t => t.id === id)
    if (i !== -1) toasts.value.splice(i, 1)
  }

  function toast(msg) { return addToast(msg, 'success') }
  function toastError(msg) { return addToast(msg, 'error') }
  function toastInfo(msg) { return addToast(msg, 'info') }
  function toastWarn(msg) { return addToast(msg, 'warning') }

  return { sidebarOpen, toasts, toggleSidebar, toast, toastError, toastInfo, toastWarn, removeToast }
})
