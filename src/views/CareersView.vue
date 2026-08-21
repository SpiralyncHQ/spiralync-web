<template>
  <div>

    <!-- Hero Header -->
    <header class="bg-navy text-white py-16 sm:py-24 relative overflow-hidden">
      <video autoplay muted loop playsinline class="absolute inset-0 w-full h-full object-cover z-0 opacity-40">
      <source src="../assets/video/career-bg.mp4" type="video/mp4" />
    </video>
    <!-- Gradient Overlay -->
    <div class="absolute inset-0 bg-gradient-to-br from-navy/85 to-navy/60 z-10 pointer-events-none"></div>

      <!-- repeating diagonal background pattern -->
      <div class="absolute inset-0 opacity-10 repeating-diagonal-lines"></div>
      
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
        <span class="block font-body font-semibold text-electric-blue text-xs sm:text-sm tracking-widest uppercase">
          Join Spiralync
        </span>
        <h1 class="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight max-w-3xl mx-auto">
          Work on things that <span class="text-electric-blue">matter.</span>
        </h1>
        <p class="font-body font-light text-slate-300 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          We're a small, senior team. Every person here has real impact. We hire for curiosity, craft, and care.
        </p>
      </div>
    </header>

    <!-- Values strip (white background) -->
    <section class="bg-white border-b border-border py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-4 md:divide-x md:divide-border">
          
          <!-- Value 1 -->
          <div class="flex flex-col items-center md:items-start text-center md:text-left px-4 space-y-2">
            <span class="text-3xl" role="img" aria-label="Wrench">🔧</span>
            <h4 class="font-display font-bold text-navy text-sm">Build with intent</h4>
            <p class="font-body font-light text-mid text-xs leading-relaxed">
              We ship thoughtfully, not frantically. Quality is our standard.
            </p>
          </div>

          <!-- Value 2 -->
          <div class="flex flex-col items-center md:items-start text-center md:text-left px-4 space-y-2">
            <span class="text-3xl" role="img" aria-label="Handshake">🤝</span>
            <h4 class="font-display font-bold text-navy text-sm">Collaboration over ego</h4>
            <p class="font-body font-light text-mid text-xs leading-relaxed">
              Good ideas can come from anywhere. We respect the draft.
            </p>
          </div>

          <!-- Value 3 -->
          <div class="flex flex-col items-center md:items-start text-center md:text-left px-4 space-y-2">
            <span class="text-3xl" role="img" aria-label="Graph">📈</span>
            <h4 class="font-display font-bold text-navy text-sm">Grow by doing</h4>
            <p class="font-body font-light text-mid text-xs leading-relaxed">
              We work on real projects that stretch our designs and logic.
            </p>
          </div>

          <!-- Value 4 -->
          <div class="flex flex-col items-center md:items-start text-center md:text-left px-4 space-y-2">
            <span class="text-3xl" role="img" aria-label="Globe">🌍</span>
            <h4 class="font-display font-bold text-navy text-sm">Remote-friendly</h4>
            <p class="font-body font-light text-mid text-xs leading-relaxed">
              Output matters more than location. Work where you thrive.
            </p>
          </div>

        </div>
      </div>
    </section>

    <!-- Open Roles section -->
    <main class="min-h-[50vh] bg-mist/20 py-16 sm:py-24 flex items-center justify-center">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 w-full">
        <!-- Coming Soon Box -->
        <div class="relative bg-white/40 backdrop-blur-md border border-border/80 rounded-card p-12 text-center max-w-2xl mx-auto shadow-sm" data-reveal>
          <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-electric-blue/10 text-electric-blue mb-4">
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 class="font-display font-extrabold text-navy text-xl sm:text-2xl mb-2">No Open Roles Right Now</h3>
          <p class="font-body font-normal text-mid text-sm sm:text-base max-w-md mx-auto leading-relaxed mb-6">
            We are not actively hiring at the moment, but we are always keen to connect with talented builders and problem solvers.
          </p>
          <AppButton variant="secondary" size="md" @click="openSpeculativeApplication">
            Send Speculative Application &rarr;
          </AppButton>
        </div>
      </div>
    </main>

    <!-- Application Form Modal -->
    <ApplicationModal
      :is-open="isModalOpen"
      :career="selectedCareer"
      @close="closeApplication"
    />

  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useContentStore } from '@/stores/content'
import { useScrollReveal } from '@/composables/useScrollReveal'
import { useHead } from '@/composables/useHead'
import ApplicationModal from '@/components/careers/ApplicationModal.vue'
import AppButton from '@/components/common/AppButton.vue'
import type { CareerListing } from '@/types'

const contentStore = useContentStore()

// Meta info tags
useHead(() => ({
  title: 'Careers | Join Spiralync',
  description: 'Explore open engineering and consulting roles at Spiralync. Work with a small, senior team building high-impact mobile and web products.',
  ogTitle: 'Spiralync Careers',
  ogDescription: 'Work on things that matter. Join the engineering and consulting team at Spiralync.',
  ogType: 'website',
  canonical: 'https://spiralync.com/careers'
}))

// Scroll reveals
useScrollReveal()

const isModalOpen = ref(false)
const selectedCareer = ref<CareerListing | null>(null)

function openSpeculativeApplication() {
  selectedCareer.value = null
  isModalOpen.value = true
}

function closeApplication() {
  isModalOpen.value = false
  selectedCareer.value = null
}

onMounted(() => {
  contentStore.fetchCareers()
})
</script>

<style scoped>
.repeating-diagonal-lines {
  background: repeating-linear-gradient(
    45deg,
    transparent,
    transparent 15px,
    rgba(255, 255, 255, 0.05) 15px,
    rgba(255, 255, 255, 0.05) 17px
  );
}
</style>
