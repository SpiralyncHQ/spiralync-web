<template>
  <section class="py-20 sm:py-28 bg-mist/50 border-b border-border overflow-hidden">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-12">
        <div class="space-y-4 text-left" data-reveal>
          <span class="block font-body font-semibold text-electric-blue text-xs tracking-wider uppercase">
            Reviews
          </span>
          <h2 class="font-display font-extrabold text-navy text-3xl sm:text-4xl md:text-5xl leading-tight">
            What our clients say.
          </h2>
          <p class="font-body font-normal text-mid text-sm sm:text-base max-w-lg leading-relaxed">
            Read about the direct business impact of our design, engineering, and consulting services.
          </p>
        </div>
        
        <!-- Navigation Buttons (Desktop) -->
        <div class="hidden md:flex gap-3" data-reveal>
          <button
            type="button"
            class="swiper-prev-btn p-3 bg-white hover:bg-electric-blue text-navy hover:text-white rounded-full shadow-[0_2px_8px_rgba(10,37,64,0.06)] border border-border cursor-pointer transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-electric-blue/30"
            aria-label="Previous slide"
          >
            <ChevronLeftIcon class="w-5 h-5" />
          </button>
          <button
            type="button"
            class="swiper-next-btn p-3 bg-white hover:bg-electric-blue text-navy hover:text-white rounded-full shadow-[0_2px_8px_rgba(10,37,64,0.06)] border border-border cursor-pointer transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-electric-blue/30"
            aria-label="Next slide"
          >
            <ChevronRightIcon class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- Testimonials Content / Placeholder -->
      <div v-if="testimonials.length > 0" class="relative overflow-visible" data-reveal data-reveal-delay="0.2">
        <Swiper
          :modules="[Autoplay, Navigation]"
          :loop="true"
          :autoplay="{
            delay: 5000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true
          }"
          :navigation="{
            prevEl: '.swiper-prev-btn',
            nextEl: '.swiper-next-btn'
          }"
          :space-between="24"
          :slides-per-view="1"
          :breakpoints="{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 }
          }"
          class="swiper-testimonials"
        >
          <SwiperSlide v-for="item in testimonials" :key="item.id">
            <AppCard class="flex flex-col h-full justify-between select-none p-6 text-left border border-border bg-white rounded-card">
              <div class="space-y-4">
                <div class="flex gap-0.5 text-electric-blue text-lg leading-none" aria-hidden="true">
                  <span v-for="i in 5" :key="i">
                    {{ i <= item.rating ? '★' : '☆' }}
                  </span>
                </div>
                <blockquote class="font-body italic text-navy text-sm sm:text-base leading-relaxed line-clamp-5">
                  "{{ item.review }}"
                </blockquote>
              </div>
              <div class="flex items-center gap-4 pt-6 border-t border-border mt-6">
                <img
                  v-if="item.clientPhotoUrl"
                  :src="item.clientPhotoUrl"
                  :alt="item.clientName"
                  class="w-11 h-11 rounded-full object-cover bg-mist border border-border"
                />
                <div
                  v-else
                  class="w-11 h-11 rounded-full bg-electric-blue/10 text-electric-blue flex items-center justify-center font-display font-bold text-sm border border-electric-blue/20"
                >
                  {{ getInitials(item.clientName) }}
                </div>
                <div class="text-left font-body">
                  <h4 class="font-bold text-navy text-sm">{{ item.clientName }}</h4>
                  <p class="text-mid text-xs">{{ item.clientTitle }} &middot; {{ item.clientCompany }}</p>
                </div>
              </div>
            </AppCard>
          </SwiperSlide>
        </Swiper>
      </div>

      <!-- Placeholder Coming Soon Box -->
      <div v-else class="mt-8 relative bg-white/40 backdrop-blur-md border border-border/80 rounded-card p-12 text-center max-w-2xl mx-auto shadow-sm" data-reveal data-reveal-delay="0.1">
        <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-electric-blue/10 text-electric-blue mb-4">
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <h3 class="font-display font-extrabold text-navy text-xl sm:text-2xl mb-2">Client Reviews Coming Soon</h3>
        <p class="font-body font-normal text-mid text-sm sm:text-base max-w-md mx-auto leading-relaxed">
          We are currently gathering feedback from our initial launch partners. Verified testimonials will be published shortly.
        </p>
      </div>

    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay, Navigation } from 'swiper/modules'
import { ChevronLeft as ChevronLeftIcon, ChevronRight as ChevronRightIcon } from 'lucide-vue-next'
import { useContentStore } from '@/stores/content'
import AppCard from '@/components/common/AppCard.vue'

// Import Swiper CSS
import 'swiper/css'
import 'swiper/css/navigation'

const contentStore = useContentStore()

onMounted(() => {
  contentStore.fetchTestimonials()
})

const testimonials = computed(() => {
  return contentStore.testimonials
})

function getInitials(name: string): string {
  const parts = name.split(' ')
  return parts.map(p => p[0]).slice(0, 2).join('').toUpperCase()
}
</script>

<style scoped>
/* Swiper wrapper overflow visibility overrides for card elevations */
.swiper-testimonials {
  overflow: visible !important;
}

.swiper-slide {
  height: auto !important; /* Forces slides to equal height */
}

/* Custom transitions on active/hover */
.swiper-prev-btn:disabled,
.swiper-next-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
