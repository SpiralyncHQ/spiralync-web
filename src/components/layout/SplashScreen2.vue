<template>
  <div
    v-if="isVisible"
    class="splash-bg fixed inset-0 z-[9999] flex flex-col items-center justify-center select-none cursor-pointer"
    :class="{ 'fade-out-active': fadeOutSplash }"
    aria-hidden="true"
    @click="skip"
  >
    <!-- Logo Video Animation -->
    <div class="absolute inset-0 flex items-center justify-center overflow-hidden">
      <video
        ref="videoPlayer"
        autoplay
        muted
        playsinline
        class="w-full h-full object-cover transition-opacity duration-500"
        :class="{ 'opacity-0': fadeOutSplash }"
        @ended="handleVideoEnded"
      >
        <source src="/logo-animation.mp4" type="video/mp4" />
      </video>
    </div>

    <!-- Skip Indicator -->
    <div
      v-if="showSkip"
      class="fixed bottom-8 right-8 text-xs font-body font-light text-white/40 tracking-wider transition-opacity duration-300"
    >
      tap to skip &rarr;
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const emit = defineEmits<{
  (e: 'done'): void
}>()

const isVisible = ref(true)
const showSkip = ref(false)
const fadeOutSplash = ref(false)
const reducedMotion = ref(false)
const videoPlayer = ref<HTMLVideoElement | null>(null)

let fallbackTimeout: number | undefined

function skip() {
  cleanupAndFadeOut()
}

function handleVideoEnded() {
  cleanupAndFadeOut()
}

function cleanupAndFadeOut() {
  if (fadeOutSplash.value) return
  fadeOutSplash.value = true
  
  if (fallbackTimeout) clearTimeout(fallbackTimeout)
  if (videoPlayer.value) {
    try {
      videoPlayer.value.pause()
    } catch (e) {
      // Ignored
    }
  }

  // Set flag in sessionStorage before unmounting
  sessionStorage.setItem('spiralync_splash_seen', 'true')
  
  setTimeout(() => {
    isVisible.value = false
    emit('done')
  }, 400) // matches the CSS fade-out transition duration
}

onMounted(() => {
  // Check if splash was already shown in the session
  const isSeen = sessionStorage.getItem('spiralync_splash_seen') === 'true'
  if (isSeen) {
    isVisible.value = false
    emit('done')
    return
  }

  // Check accessibility preferences
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reducedMotion.value) {
    // Instantly bypass splash for accessibility
    isVisible.value = false
    emit('done')
  } else {
    // Show the skip indicator after a short delay
    setTimeout(() => {
      showSkip.value = true
    }, 1000)

    // Fallback safety timeout (8 seconds) to prevent infinite load screen
    fallbackTimeout = window.setTimeout(() => {
      cleanupAndFadeOut()
    }, 8000)
  }
})
</script>

<style scoped>
/* Background Base Styles */
.splash-bg {
  background-color: #0A2540; /* Start in brand Navy for the video overlay */
  transition: opacity 0.40s ease-out;
}

/* Splash Fade Out */
.splash-bg.fade-out-active {
  opacity: 0;
  pointer-events: none;
}
</style>
