<template>
  <AdminLayout title="System Audit Logs">
    <div class="space-y-6 font-body text-sm text-charcoal">
      
      <!-- Filters and Search Bar -->
      <div class="bg-white p-4 rounded-xl border border-border shadow-xs space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <!-- Search Email -->
          <div class="relative">
            <SearchIcon class="absolute left-3 top-2.5 w-4 h-4 text-mid" />
            <input
              v-model="searchText"
              type="text"
              placeholder="Search by admin email..."
              class="w-full pl-9 pr-4 py-2 text-xs border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue bg-mist/20"
              @input="currentPage = 1"
            />
          </div>

          <!-- Action Filter -->
          <div>
            <select
              v-model="selectedAction"
              class="w-full px-3 py-2 text-xs border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue bg-mist/20 cursor-pointer"
              @change="currentPage = 1"
            >
              <option value="all">All Actions</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="delete">Delete</option>
              <option value="publish">Publish</option>
              <option value="archive">Archive</option>
              <option value="login">Login</option>
            </select>
          </div>

          <!-- Entity Filter -->
          <div>
            <select
              v-model="selectedEntity"
              class="w-full px-3 py-2 text-xs border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue bg-mist/20 cursor-pointer"
              @change="currentPage = 1"
            >
              <option value="all">All Sections</option>
              <option value="blog">Blog</option>
              <option value="project">Project</option>
              <option value="category">Category</option>
              <option value="career">Career Listing</option>
              <option value="enquiry">Enquiry Inbox</option>
              <option value="auth">Authentication</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Logs Table -->
      <AppCard class="p-0 border border-border overflow-hidden">
        <div v-if="loading" class="p-12 flex justify-center items-center">
          <AppSpinner size="lg" />
        </div>

        <div v-else-if="filteredLogs.length === 0" class="p-12 text-center text-mid font-body">
          No audit activities matching your criteria.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-mist/35 border-b border-border text-navy text-xs font-semibold uppercase tracking-wider select-none">
                <th class="px-6 py-4 w-48">Timestamp</th>
                <th class="px-6 py-4">User</th>
                <th class="px-6 py-4 w-28">Action</th>
                <th class="px-6 py-4 w-32">Section</th>
                <th class="px-6 py-4">Item Reference</th>
                <th class="px-6 py-4">Details</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border text-xs">
              <tr
                v-for="log in paginatedLogs"
                :key="log.id"
                class="hover:bg-mist/10 transition-colors"
              >
                <!-- Timestamp -->
                <td class="px-6 py-4 text-charcoal/70">
                  {{ formatDate(log.createdAt) }}
                </td>

                <!-- Admin Email -->
                <td class="px-6 py-4 font-semibold text-navy">
                  {{ log.userEmail }}
                </td>

                <!-- Action Badge -->
                <td class="px-6 py-4">
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border"
                    :class="getActionBadgeClass(log.action)"
                  >
                    {{ log.action }}
                  </span>
                </td>

                <!-- Entity Section Badge -->
                <td class="px-6 py-4">
                  <span
                    class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold text-charcoal bg-mist border border-border"
                  >
                    {{ log.entityType }}
                  </span>
                </td>

                <!-- Title/ID Ref -->
                <td class="px-6 py-4 font-medium text-navy max-w-xs truncate" :title="log.entityTitle">
                  {{ log.entityTitle || log.entityId }}
                </td>

                <!-- Details -->
                <td class="px-6 py-4 text-charcoal/70 max-w-sm truncate" :title="log.details">
                  {{ log.details || '-' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </AppCard>

      <!-- Pagination Footer -->
      <div v-if="totalPages > 1" class="flex items-center justify-between font-body text-sm text-charcoal/70">
        <div>
          Showing page {{ currentPage }} of {{ totalPages }}
        </div>
        <div class="flex items-center gap-2">
          <AppButton
            variant="secondary"
            size="sm"
            :disabled="currentPage === 1"
            @click="currentPage--"
          >
            Previous
          </AppButton>
          <AppButton
            variant="secondary"
            size="sm"
            :disabled="currentPage === totalPages"
            @click="currentPage++"
          >
            Next
          </AppButton>
        </div>
      </div>

    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Search as SearchIcon } from 'lucide-vue-next'
import { db } from '@/firebase/config'
import { collection, query, orderBy, getDocs } from 'firebase/firestore'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import AppCard from '@/components/common/AppCard.vue'
import AppButton from '@/components/common/AppButton.vue'
import AppSpinner from '@/components/common/AppSpinner.vue'

interface AuditLog {
  id: string
  action: string
  entityType: string
  entityId: string
  entityTitle: string
  userEmail: string
  createdAt: any
  details?: string
}

const logs = ref<AuditLog[]>([])
const loading = ref(true)

// Filters
const searchText = ref('')
const selectedAction = ref('all')
const selectedEntity = ref('all')

// Pagination
const currentPage = ref(1)
const itemsPerPage = 25

onMounted(async () => {
  try {
    const q = query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'))
    const snap = await getDocs(q)
    logs.value = snap.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as AuditLog))
  } catch (err) {
    console.error('Failed to fetch audit logs:', err)
  } finally {
    loading.value = false
  }
})

// Filtering Computed
const filteredLogs = computed(() => {
  let list = logs.value

  if (selectedAction.value !== 'all') {
    list = list.filter(l => l.action === selectedAction.value)
  }

  if (selectedEntity.value !== 'all') {
    list = list.filter(l => l.entityType === selectedEntity.value)
  }

  if (searchText.value.trim()) {
    const s = searchText.value.toLowerCase()
    list = list.filter(l => l.userEmail && l.userEmail.toLowerCase().includes(s))
  }

  return list
})

// Pagination Computed
const paginatedLogs = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return filteredLogs.value.slice(start, start + itemsPerPage)
})

const totalPages = computed(() => {
  return Math.ceil(filteredLogs.value.length / itemsPerPage) || 1
})

// Styling badges helpers
function getActionBadgeClass(action: string) {
  switch (action) {
    case 'create':
      return 'bg-green-50 text-green-700 border-green-200'
    case 'update':
      return 'bg-blue-50 text-blue-700 border-blue-200'
    case 'delete':
      return 'bg-red-50 text-red-700 border-red-200'
    case 'publish':
      return 'bg-electric-blue/10 text-electric-blue border-electric-blue/20'
    case 'archive':
      return 'bg-yellow-50 text-yellow-700 border-yellow-200'
    case 'login':
      return 'bg-purple-50 text-purple-700 border-purple-200'
    default:
      return 'bg-mist text-charcoal border-border'
  }
}

// Date formatter helper
function formatDate(timestamp: any) {
  if (!timestamp) return ''
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}
</script>
