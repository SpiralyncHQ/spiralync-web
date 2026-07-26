<template>
  <AdminLayout title="Enquiries">
    <!-- Main Content -->
    <div class="space-y-6 font-body text-sm text-charcoal">
      
      <!-- Filters and Tabs Bar -->
      <div class="bg-white p-4 rounded-xl border border-border space-y-4 shadow-xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <!-- Filter Tabs -->
          <div class="flex border-b border-border w-fit">
            <button
              v-for="tab in tabs"
              :key="tab.value"
              type="button"
              class="px-4 py-2 border-b-2 font-semibold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer focus:outline-none"
              :class="[
                activeTab === tab.value
                  ? 'border-electric-blue text-electric-blue font-extrabold'
                  : 'border-transparent text-mid hover:text-charcoal'
              ]"
              @click="setTab(tab.value)"
            >
              {{ tab.label }}
              <span
                v-if="tab.value === 'unread' && enquiriesStore.unreadCount > 0"
                class="ml-1 px-1.5 py-0.5 text-[10px] font-extrabold bg-electric-blue text-navy rounded-full"
              >
                {{ enquiriesStore.unreadCount }}
              </span>
            </button>
          </div>

          <!-- Search filter -->
          <div class="relative w-full sm:max-w-xs">
            <SearchIcon class="absolute left-3 top-2.5 w-4 h-4 text-mid" />
            <input
              v-model="searchText"
              type="text"
              placeholder="Search by name, email..."
              class="w-full pl-9 pr-4 py-2 text-xs border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue bg-mist/20"
              @input="currentPage = 1"
            />
          </div>
        </div>

        <!-- Bulk Actions Panel (Visible when rows selected) -->
        <div
          v-if="selectedIds.length > 0"
          class="flex items-center gap-3 bg-mist/20 p-3 rounded-lg border border-border"
        >
          <span class="text-xs font-semibold text-charcoal/70">
            {{ selectedIds.length }} rows selected
          </span>
          <div class="flex gap-2">
            <AppButton
              variant="secondary"
              size="sm"
              class="py-1 px-3 text-xs bg-white"
              @click="bulkMarkRead"
            >
              Mark Read
            </AppButton>
            <AppButton
              variant="ghost"
              size="sm"
              class="py-1 px-3 text-xs text-charcoal hover:bg-mist bg-white"
              @click="bulkArchive"
            >
              Archive
            </AppButton>
          </div>
        </div>
      </div>

      <!-- Table View -->
      <AppCard class="p-0 border border-border overflow-hidden">
        <div v-if="enquiriesStore.enquiries.length === 0" class="p-12 flex justify-center items-center">
          <AppSpinner size="lg" />
        </div>
        
        <div v-else-if="filteredEnquiries.length === 0" class="p-12 text-center text-mid font-body">
          No enquiries matching your current filters.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-mist/35 border-b border-border text-navy text-xs font-semibold uppercase tracking-wider select-none">
                <th class="px-6 py-4 w-12 text-center">
                  <input
                    type="checkbox"
                    :checked="isAllSelected"
                    class="rounded border-border focus:ring-electric-blue focus:ring-offset-0 text-electric-blue cursor-pointer"
                    @change="toggleSelectAll"
                  />
                </th>
                <th class="px-6 py-4 w-28">Type</th>
                <th class="px-6 py-4">Sender</th>
                <th class="px-6 py-4">Subject / details</th>
                <th class="px-6 py-4 w-44">Date Received</th>
                <th class="px-6 py-4 w-24">Status</th>
                <th class="px-6 py-4 text-right w-28">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="enq in paginatedEnquiries"
                :key="enq.id"
                class="hover:bg-mist/10 cursor-pointer"
                :class="{ 'bg-electric-blue/5 font-medium': !enq.read }"
                @click="openDetail(enq)"
              >
                <!-- Checkbox -->
                <td class="px-6 py-4 text-center" @click.stop>
                  <input
                    type="checkbox"
                    v-model="selectedIds"
                    :value="enq.id"
                    class="rounded border-border focus:ring-electric-blue focus:ring-offset-0 text-electric-blue cursor-pointer"
                  />
                </td>

                <!-- Badge Type -->
                <td class="px-6 py-4">
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                    :class="[
                      enq.type === 'quote'
                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    ]"
                  >
                    {{ enq.type === 'quote' ? 'Quote' : 'Contact' }}
                  </span>
                </td>

                <!-- Name & Email -->
                <td class="px-6 py-4">
                  <div class="font-semibold text-navy">{{ enq.name }}</div>
                  <div class="text-xs text-charcoal/70 truncate max-w-[150px]" :title="enq.email">
                    {{ enq.email }}
                  </div>
                </td>

                <!-- Description / Preview -->
                <td class="px-6 py-4">
                  <div class="truncate max-w-xs sm:max-w-md" :title="enq.message">
                    <span v-if="enq.type === 'quote'" class="font-semibold text-charcoal">
                      [{{ enq.projectType || 'Project' }}]
                    </span>
                    {{ enq.message }}
                  </div>
                </td>

                <!-- Date -->
                <td class="px-6 py-4 text-charcoal/70 text-xs">
                  {{ formatDate(enq.createdAt) }}
                </td>

                <!-- Status -->
                <td class="px-6 py-4">
                  <span class="flex items-center gap-1.5 text-xs">
                    <span
                      class="w-2 h-2 rounded-full"
                      :class="enq.read ? 'bg-mid/30' : 'bg-electric-blue'"
                    ></span>
                    {{ enq.read ? 'Read' : 'Unread' }}
                  </span>
                </td>

                <!-- Actions -->
                <td class="px-6 py-4 text-right" @click.stop>
                  <div class="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      class="p-1.5 text-charcoal hover:text-electric-blue hover:bg-mist rounded cursor-pointer transition-colors"
                      title="View Details"
                      @click="openDetail(enq)"
                    >
                      <PenIcon class="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      class="p-1.5 text-charcoal hover:text-electric-blue hover:bg-mist rounded cursor-pointer transition-colors"
                      title="Archive Enquiry"
                      @click="archiveEnquiry(enq)"
                    >
                      <ArchiveIcon class="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      class="p-1.5 text-charcoal hover:text-red-500 hover:bg-red-50 rounded cursor-pointer transition-colors"
                      title="Delete permanently"
                      @click="triggerDelete(enq)"
                    >
                      <TrashIcon class="w-4 h-4" />
                    </button>
                  </div>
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

    <!-- DETAIL VIEW MODAL -->
    <AppModal
      v-model="detailModalOpen"
      title="Enquiry Details"
      size="lg"
    >
      <div v-if="selectedEnquiry" class="space-y-6 font-body text-sm text-charcoal">
        <!-- Main header profile card -->
        <div class="bg-mist/10 p-4 rounded-xl border border-border grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="space-y-1">
            <p class="text-[10px] text-mid uppercase font-bold tracking-wider">Sender Profile</p>
            <h4 class="text-base font-extrabold text-navy">{{ selectedEnquiry.name }}</h4>
            <p v-if="selectedEnquiry.company" class="text-xs text-charcoal font-semibold">
              {{ selectedEnquiry.company }}
            </p>
          </div>
          <div class="space-y-1 sm:text-right">
            <p class="text-[10px] text-mid uppercase font-bold tracking-wider">Date Received</p>
            <p class="text-xs font-semibold text-navy">{{ formatDate(selectedEnquiry.createdAt) }}</p>
            <p class="text-[10px] text-charcoal/70">
              Type: <span class="font-bold text-electric-blue">{{ selectedEnquiry.type === 'quote' ? 'Quote Estimate' : 'General Contact' }}</span>
            </p>
          </div>
        </div>

        <!-- Contact Methods Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="border border-border p-3.5 rounded-lg">
            <p class="text-[10px] font-bold text-mid uppercase tracking-wider mb-0.5">Email Address</p>
            <a :href="`mailto:${selectedEnquiry.email}`" class="text-electric-blue font-semibold hover:underline">
              {{ selectedEnquiry.email }}
            </a>
          </div>
          <div class="border border-border p-3.5 rounded-lg">
            <p class="text-[10px] font-bold text-mid uppercase tracking-wider mb-0.5">Phone Number</p>
            <p class="font-semibold text-navy">{{ selectedEnquiry.phone || 'Not provided' }}</p>
          </div>
        </div>

        <!-- Quote Details Grid (if type is quote) -->
        <div
          v-if="selectedEnquiry.type === 'quote'"
          class="border border-border p-4 rounded-xl space-y-4"
        >
          <p class="text-xs font-bold text-mid uppercase tracking-wider">Estimate Parameters</p>
          <div class="grid grid-cols-3 gap-4">
            <div>
              <p class="text-[10px] font-bold text-mid uppercase">Project Type</p>
              <p class="font-semibold text-navy text-xs">{{ selectedEnquiry.projectType }}</p>
            </div>
            <div>
              <p class="text-[10px] font-bold text-mid uppercase">Estimated Budget</p>
              <p class="font-semibold text-navy text-xs">{{ selectedEnquiry.budget }}</p>
            </div>
            <div>
              <p class="text-[10px] font-bold text-mid uppercase">Target Timeline</p>
              <p class="font-semibold text-navy text-xs">{{ selectedEnquiry.timeline }}</p>
            </div>
          </div>
        </div>

        <!-- Message -->
        <div class="space-y-1.5">
          <p class="text-xs font-bold text-mid uppercase tracking-wider">Message Description</p>
          <div class="bg-white border border-border p-4 rounded-xl text-charcoal/90 leading-relaxed whitespace-pre-wrap">
            {{ selectedEnquiry.message }}
          </div>
        </div>
      </div>

      <template #footer>
        <div v-if="selectedEnquiry" class="flex flex-wrap items-center justify-between w-full gap-3 font-body">
          <!-- Left side controls -->
          <div class="flex gap-2">
            <AppButton
              variant="secondary"
              size="sm"
              @click="toggleReadState(selectedEnquiry)"
            >
              {{ selectedEnquiry.read ? 'Mark Unread' : 'Mark Read' }}
            </AppButton>
            <AppButton
              variant="ghost"
              size="sm"
              class="text-charcoal hover:bg-mist bg-mist/30"
              @click="archiveEnquiry(selectedEnquiry)"
            >
              Archive
            </AppButton>
          </div>
          
          <!-- Right side controls -->
          <div class="flex gap-2">
            <AppButton
              variant="primary"
              size="sm"
              class="bg-red-500 hover:bg-red-600 border-0"
              @click="triggerDelete(selectedEnquiry)"
            >
              Delete
            </AppButton>
            <a
              :href="`mailto:${selectedEnquiry.email}?subject=Re: Your Spiralync enquiry`"
              class="inline-flex items-center justify-center font-body font-semibold transition-all duration-200 px-5 py-2.5 text-sm bg-electric-blue hover:bg-navy text-navy hover:text-white rounded-lg shadow-xs cursor-pointer select-none border-0"
            >
              Reply by email
            </a>
          </div>
        </div>
      </template>
    </AppModal>

    <!-- DELETE PERMANENTLY MODAL -->
    <AppModal
      v-model="deleteModalOpen"
      title="Delete Enquiry Permanently"
      size="sm"
    >
      <div class="space-y-4">
        <p class="text-sm text-charcoal">
          Are you sure you want to permanently delete this enquiry? This action is irreversible.
        </p>
      </div>
      <template #footer>
        <AppButton variant="ghost" size="sm" @click="deleteModalOpen = false">
          Cancel
        </AppButton>
        <AppButton
          variant="primary"
          size="sm"
          class="bg-red-500 hover:bg-red-600 border-0"
          :loading="deleting"
          @click="confirmDelete"
        >
          Delete permanently
        </AppButton>
      </template>
    </AppModal>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Search as SearchIcon,
  Pen as PenIcon,
  Trash as TrashIcon,
  Archive as ArchiveIcon,
} from 'lucide-vue-next'
import { db } from '@/firebase/config'
import { doc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore'
import { useEnquiriesStore } from '@/stores/enquiries'
import { useToast } from '@/composables/useToast'
import { logActivity } from '@/composables/useAuditLog'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import AppButton from '@/components/common/AppButton.vue'
import AppModal from '@/components/common/AppModal.vue'
import AppCard from '@/components/common/AppCard.vue'
import AppSpinner from '@/components/common/AppSpinner.vue'
import type { Enquiry } from '@/types'

const enquiriesStore = useEnquiriesStore()
const { toast } = useToast()

const activeTab = ref<'all' | 'contact' | 'quote' | 'unread'>('all')
const searchText = ref('')

const tabs = [
  { label: 'All', value: 'all' },
  { label: 'Contact', value: 'contact' },
  { label: 'Quote Requests', value: 'quote' },
  { label: 'Unread', value: 'unread' }
]

// Modal & deletion states
const detailModalOpen = ref(false)
const selectedEnquiry = ref<Enquiry | null>(null)

const deleteModalOpen = ref(false)
const activeDeleteId = ref('')
const deleting = ref(false)

// Bulk selections
const selectedIds = ref<string[]>([])

// Pagination
const itemsPerPage = 20
const currentPage = ref(1)

// Computed list based on tabs & search
const filteredEnquiries = computed(() => {
  let list = enquiriesStore.activeEnquiries
  
  if (activeTab.value === 'contact') {
    list = list.filter(e => e.type === 'contact')
  } else if (activeTab.value === 'quote') {
    list = list.filter(e => e.type === 'quote')
  } else if (activeTab.value === 'unread') {
    list = list.filter(e => !e.read)
  }

  if (searchText.value.trim()) {
    const s = searchText.value.toLowerCase()
    list = list.filter(e => 
      e.name.toLowerCase().includes(s) ||
      e.email.toLowerCase().includes(s) ||
      (e.company && e.company.toLowerCase().includes(s)) ||
      (e.message && e.message.toLowerCase().includes(s))
    )
  }

  return list
})

const paginatedEnquiries = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return filteredEnquiries.value.slice(start, start + itemsPerPage)
})

const totalPages = computed(() => {
  return Math.ceil(filteredEnquiries.value.length / itemsPerPage) || 1
})

const isAllSelected = computed(() => {
  return paginatedEnquiries.value.length > 0 && selectedIds.value.length === paginatedEnquiries.value.length
})

// Tab handler
function setTab(val: any) {
  activeTab.value = val
  currentPage.value = 1
  selectedIds.value = []
}

// Bulk Actions
function toggleSelectAll() {
  if (isAllSelected.value) {
    selectedIds.value = []
  } else {
    selectedIds.value = paginatedEnquiries.value.map(e => e.id)
  }
}

async function bulkMarkRead() {
  if (selectedIds.value.length === 0) return
  try {
    const batch = writeBatch(db)
    selectedIds.value.forEach(id => {
      batch.update(doc(db, 'enquiries', id), { read: true })
    })
    await batch.commit()
    await logActivity('update', 'enquiry', selectedIds.value.join(','), `${selectedIds.value.length} enquiries`, 'Bulk marked enquiries as read')
    toast.success('Selected enquiries marked as read.')
    selectedIds.value = []
  } catch (err) {
    console.error('Failed bulk mark read:', err)
    toast.error('Failed to update enquiries.')
  }
}

async function bulkArchive() {
  if (selectedIds.value.length === 0) return
  try {
    const batch = writeBatch(db)
    selectedIds.value.forEach(id => {
      batch.update(doc(db, 'enquiries', id), { archived: true })
    })
    await batch.commit()
    await logActivity('archive', 'enquiry', selectedIds.value.join(','), `${selectedIds.value.length} enquiries`, 'Bulk archived enquiries')
    toast.success('Selected enquiries archived.')
    selectedIds.value = []
  } catch (err) {
    console.error('Failed bulk archive:', err)
    toast.error('Failed to archive enquiries.')
  }
}

// Details Viewer
async function openDetail(enq: Enquiry) {
  selectedEnquiry.value = enq
  detailModalOpen.value = true
  
  if (!enq.read) {
    try {
      await updateDoc(doc(db, 'enquiries', enq.id), { read: true })
      await logActivity('update', 'enquiry', enq.id, enq.name, 'Marked enquiry as read upon viewing')
    } catch (err) {
      console.error('Failed to mark read:', err)
    }
  }
}

// Toggle read state
async function toggleReadState(enq: Enquiry) {
  try {
    const nextState = !enq.read
    await updateDoc(doc(db, 'enquiries', enq.id), { read: nextState })
    await logActivity('update', 'enquiry', enq.id, enq.name, nextState ? 'Marked enquiry as read' : 'Marked enquiry as unread')
    if (selectedEnquiry.value && selectedEnquiry.value.id === enq.id) {
      selectedEnquiry.value.read = nextState
    }
    toast.success(nextState ? 'Marked as read.' : 'Marked as unread.')
  } catch (err) {
    console.error('Failed to toggle read state:', err)
    toast.error('Failed to update status.')
  }
}

// Soft archive
async function archiveEnquiry(enq: Enquiry) {
  try {
    await updateDoc(doc(db, 'enquiries', enq.id), { archived: true })
    await logActivity('archive', 'enquiry', enq.id, enq.name, 'Archived enquiry submission')
    toast.success('Enquiry moved to archive.')
    detailModalOpen.value = false
  } catch (err) {
    console.error('Failed to archive enquiry:', err)
    toast.error('Failed to archive enquiry.')
  }
}

// Deletion Permanent Actions
function triggerDelete(enq: Enquiry) {
  activeDeleteId.value = enq.id
  deleteModalOpen.value = true
}

async function confirmDelete() {
  deleting.value = true
  try {
    await deleteDoc(doc(db, 'enquiries', activeDeleteId.value))
    await logActivity('delete', 'enquiry', activeDeleteId.value, selectedEnquiry.value?.name || 'Enquiry Submission', 'Permanently deleted enquiry')
    toast.success('Enquiry deleted permanently.')
    deleteModalOpen.value = false
    detailModalOpen.value = false
  } catch (err) {
    console.error('Failed to delete enquiry:', err)
    toast.error('Failed to delete enquiry.')
  } finally {
    deleting.value = false
  }
}

// Formatters
function formatDate(timestamp: any) {
  if (!timestamp) return ''
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>
