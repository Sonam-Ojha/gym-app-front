import { useUiStore } from '@/stores/ui'

export function useToast() {
  const ui = useUiStore()
  return {
    success: (msg) => ui.toast(msg),
    error: (msg) => ui.toastError(msg),
    info: (msg) => ui.toastInfo(msg),
    warn: (msg) => ui.toastWarn(msg),
  }
}
