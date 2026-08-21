<template>
  <div>
    
    <!-- Hero Header -->
    <header class="bg-navy text-white py-16 sm:py-24 relative overflow-hidden">
      <video autoplay muted loop playsinline class="absolute inset-0 w-full h-full object-cover z-0 opacity-40">
      <source src="../assets/video/blog-bg.mp4" type="video/mp4" />
    </video>
    <!-- Gradient Overlay -->
    <div class="absolute inset-0 bg-gradient-to-br from-navy/85 to-navy/60 z-10 pointer-events-none"></div>

      <!-- subtle grid background lines -->
      <div class="absolute inset-0 opacity-5 bg-[linear-gradient(to_right,rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
      
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
        <span class="block font-body font-semibold text-electric-blue text-xs sm:text-sm tracking-widest uppercase">
          Spiralync Blog
        </span>
        <h1 class="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight max-w-3xl mx-auto">
          Insights, builds, and things we've <span class="text-electric-blue">learned.</span>
        </h1>
        <p class="font-body font-light text-slate-300 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          Engineering articles, project write-ups, and thoughts from the Spiralync team.
        </p>

        <!-- Search Bar -->
        <div class="pt-4 flex justify-center">
          <div class="relative w-full max-w-[520px]">
            <span class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <SearchIcon class="w-5 h-5 text-mid" />
            </span>
            <input
              v-model="searchQuery"
              type="text"
              class="w-full pl-12 pr-4 py-3 bg-white text-navy font-body text-sm rounded-full border border-border focus:outline-hidden focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue placeholder-mid shadow-lg"
              placeholder="Search articles..."
            />
            <button
              v-if="searchQuery"
              type="button"
              class="absolute inset-y-0 right-0 pr-4 flex items-center text-mid hover:text-navy cursor-pointer focus:outline-none"
              @click="clearSearch"
            >
              &times;
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content Area -->
    <main class="min-h-[50vh] bg-mist/20 py-16 sm:py-24 flex items-center justify-center">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <!-- Coming Soon Box -->
        <div class="relative bg-white/40 backdrop-blur-md border border-border/80 rounded-card p-12 text-center max-w-2xl mx-auto shadow-sm" data-reveal>
          <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-electric-blue/10 text-electric-blue mb-4">
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <h3 class="font-display font-extrabold text-navy text-xl sm:text-2xl mb-2">Insights & Articles Coming Soon</h3>
          <p class="font-body font-normal text-mid text-sm sm:text-base max-w-md mx-auto leading-relaxed">
            We are writing deep dives on mobile engineering, cloud architecture, and modern product design. Subscribe or check back soon to read our insights.
          </p>
        </div>
      </div>
    </main>
  </div>
</template>
<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { Search as SearchIcon } from 'lucide-vue-next'
import { useContentStore } from '@/stores/content'
import { useScrollReveal } from '@/composables/useScrollReveal'
import { useHead } from '@/composables/useHead'

const contentStore = useContentStore()

// Meta Data
useHead(() => ({
  title: 'Blog & Engineering Insights | Spiralync',
  description: 'Read technical write-ups, cloud computing advice, and mobile engineering guides from the team at Spiralync.',
  ogTitle: 'Spiralync Blog',
  ogDescription: 'Insights, builds, and engineering updates from Spiralync.',
  ogType: 'website',
  canonical: 'https://spiralync.com/blog'
}))

// Scroll reveals
useScrollReveal()

const searchQuery = ref('')
const debouncedQuery = ref('')
let debounceTimeout: any = null

// Real-time debounce watchers
watch(searchQuery, (newVal) => {
  if (debounceTimeout) clearTimeout(debounceTimeout)
  debounceTimeout = setTimeout(() => {
    debouncedQuery.value = newVal.trim()
  }, 300)
})

function clearSearch() {
  searchQuery.value = ''
  debouncedQuery.value = ''
}

onMounted(() => {
  contentStore.fetchBlogPosts()
})
</script>
