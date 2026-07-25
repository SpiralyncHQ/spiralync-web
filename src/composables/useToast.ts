import { ref } from 'vue'

export interface Toast {
  id: string
  type: 'success' | 'error' | 'info'
  message: string
}

const toasts = ref<Toast[]>([])

export function useToast() {
  function addToast(type: 'success' | 'error' | 'info', message: string) {
    const id = Math.random().toString(36).substring(2, 9)
    toasts.value.push({ id, type, message })
    setTimeout(() => {
      removeToast(id)
    }, 4000)
  }

  function removeToast(id: string) {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  const toast = {
    success: (msg: string) => addToast('success', msg),
    error: (msg: string) => addToast('error', msg),
    info: (msg: string) => addToast('info', msg),
  }

  return { toasts, toast, removeToast }
}
