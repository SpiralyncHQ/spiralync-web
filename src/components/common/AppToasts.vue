<template>
  <div class="fixed top-6 right-6 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none">
    <TransitionGroup
      name="toast"
      tag="div"
      class="flex flex-col gap-3"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto bg-white border-l-4 rounded-lg shadow-lg flex items-start gap-3 p-4 select-none relative overflow-hidden transition-all duration-300"
        :class="[
          toast.type === 'success' ? 'border-electric-blue' : '',
          toast.type === 'error' ? 'border-red-500' : '',
          toast.type === 'info' ? 'border-navy' : ''
        ]"
      >
        <!-- Icon -->
        <div class="flex-shrink-0 mt-0.5">
          <CheckCircleIcon v-if="toast.type === 'success'" class="w-5 h-5 text-electric-blue" />
          <AlertCircleIcon v-else-if="toast.type === 'error'" class="w-5 h-5 text-red-500" />
          <InfoIcon v-else class="w-5 h-5 text-navy" />
        </div>

        <!-- Content -->
        <div class="flex-1 pr-6 font-body text-sm font-medium text-charcoal">
          {{ toast.message }}
        </div>

        <!-- Close Button -->
        <button
          type="button"
          class="absolute top-3 right-3 text-mid hover:text-charcoal cursor-pointer p-0.5 rounded-md hover:bg-mist transition-colors focus:outline-none"
          aria-label="Dismiss toast"
          @click="removeToast(toast.id)"
        >
          <XIcon class="w-4 h-4" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { useToast } from '@/composables/useToast'
import {
  CheckCircle as CheckCircleIcon,
  AlertCircle as AlertCircleIcon,
  Info as InfoIcon,
  X as XIcon
} from 'lucide-vue-next'

const { toasts, removeToast } = useToast()
</script>

<style scoped>
.toast-enter-from {
  opacity: 0;
  transform: translateX(30px) scale(0.9);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(30px) scale(0.9);
}
.toast-leave-active {
  position: absolute;
  width: 100%;
}
</style>
