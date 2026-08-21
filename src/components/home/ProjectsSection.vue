<template>
  <section id="projects" class="py-20 sm:py-28 bg-mist/20 overflow-hidden border-t border-b border-border">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <!-- Section Header -->
      <div class="space-y-4 mb-12 text-left" data-reveal>
        <span class="block font-body font-semibold text-electric-blue text-xs tracking-wider uppercase">
          Portfolio
        </span>
        <h2 class="font-display font-extrabold text-navy text-3xl sm:text-4xl md:text-5xl leading-tight">
          Things we've <span class="text-gradient">built.</span>
        </h2>
        <p class="font-body font-normal text-mid text-sm sm:text-base max-w-xl leading-relaxed">
          We construct clean, high-performance apps and platforms engineered for durability and scale.
        </p>
      </div>

      <!-- Coming Soon Box -->
      <div class="mt-8 relative bg-white/40 backdrop-blur-md border border-border/80 rounded-card p-12 text-center max-w-2xl mx-auto shadow-sm" data-reveal data-reveal-delay="0.1">
        <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-electric-blue/10 text-electric-blue mb-4">
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
        </div>
        <h3 class="font-display font-extrabold text-navy text-xl sm:text-2xl mb-2">Our Portfolio is getting an upgrade</h3>
        <p class="font-body font-normal text-mid text-sm sm:text-base max-w-md mx-auto leading-relaxed">
          We are currently packaging our latest case studies, enterprise applications, and bespoke web platforms. Check back soon.
        </p>
      </div>

    </div>
  </section>
</template>
<script setup lang="ts">
import { onMounted } from 'vue'
import { useContentStore } from '@/stores/content'

const contentStore = useContentStore()

onMounted(() => {
  contentStore.fetchProjects()
  contentStore.fetchCategories()
})
</script>
