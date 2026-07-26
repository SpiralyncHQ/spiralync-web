<template>
  <div class="min-h-screen bg-mist/30 flex">
    <AdminSidebar :is-open="sidebarOpen" @close="sidebarOpen = false" />
    
    <div class="flex-1 flex flex-col min-h-screen overflow-x-hidden">
      <!-- Header -->
      <header class="h-20 bg-white border-b border-border flex items-center justify-between px-6 lg:px-8 shrink-0">
        <div class="flex items-center gap-4">
          <button
            type="button"
            class="lg:hidden text-charcoal hover:bg-mist p-2 rounded-lg cursor-pointer focus:outline-none"
            @click="sidebarOpen = true"
            aria-label="Open sidebar"
          >
            <MenuIcon class="w-6 h-6" />
          </button>
          <h2 class="text-xl font-display font-bold text-navy">{{ title }}</h2>
        </div>
        
        <!-- Action Buttons Slot -->
        <div class="flex items-center gap-3">
          <!-- Theme Toggle Button -->
          <button
            type="button"
            class="p-2 rounded-lg text-charcoal hover:bg-mist cursor-pointer focus:outline-none transition-colors"
            @click="toggleTheme"
            :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
          >
            <SunIcon v-if="isDark" class="w-5 h-5 text-electric-blue" />
            <MoonIcon v-else class="w-5 h-5 text-navy" />
          </button>
          <slot name="header-actions" />
        </div>
      </header>
      
      <!-- Main Content -->
      <main class="flex-1 p-6 lg:p-8 space-y-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Menu as MenuIcon, Sun as SunIcon, Moon as MoonIcon } from 'lucide-vue-next'
import AdminSidebar from '@/components/layout/AdminSidebar.vue'
import { useEnquiriesStore } from '@/stores/enquiries'
import { useTheme } from '@/composables/useTheme'

defineProps<{
  title: string
}>()

const sidebarOpen = ref(false)
const enquiriesStore = useEnquiriesStore()
const { isDark, toggleTheme, initTheme } = useTheme()

let unsubscribe: (() => void) | null = null

onMounted(() => {
  initTheme()
  unsubscribe = enquiriesStore.subscribeToEnquiries()
})

onUnmounted(() => {
  if (unsubscribe) {
    unsubscribe()
  }
})
</script>
