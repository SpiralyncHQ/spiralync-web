<template>
  <AdminLayout title="Dashboard Overview">
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
      <router-link
        v-for="(stat, idx) in stats"
        :key="idx"
        :to="stat.path"
        class="block group hover:-translate-y-1 transition-all duration-300"
      >
        <AppCard class="h-full border border-border group-hover:border-electric-blue/40 group-hover:shadow-md transition-all duration-300">
          <div class="space-y-2 font-body">
            <p class="text-xs font-semibold text-mid group-hover:text-electric-blue uppercase tracking-wider transition-colors duration-200">
              {{ stat.name }}
            </p>
            <h3 class="text-3xl font-display font-extrabold text-navy">
              {{ stat.value }}
            </h3>
          </div>
        </AppCard>
      </router-link>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useContentStore } from '@/stores/content'
import { useEnquiriesStore } from '@/stores/enquiries'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import AppCard from '@/components/common/AppCard.vue'

const contentStore = useContentStore()
const enquiriesStore = useEnquiriesStore()

onMounted(async () => {
  await Promise.all([
    contentStore.fetchProjects(),
    contentStore.fetchCareers(),
    contentStore.fetchBlogPosts()
  ])
})

const stats = computed(() => [
  { name: 'Total Projects', value: contentStore.projects.length.toString(), path: '/tty_admin/projects' },
  { name: 'Active Openings', value: contentStore.careers.filter(c => c.active).length.toString(), path: '/tty_admin/careers' },
  { name: 'Blog Posts', value: contentStore.blogPosts.length.toString(), path: '/tty_admin/blog' },
  { name: 'Unread Enquiries', value: enquiriesStore.unreadCount.toString(), path: '/tty_admin/enquiries' }
])
</script>

