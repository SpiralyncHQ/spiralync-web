<template>
  <AdminLayout title="Job Listings">
    <template #header-actions>
      <AppButton
        variant="electric-blue"
        size="sm"
        @click="openNewRoleModal"
      >
        Post New Role +
      </AppButton>
    </template>

    <!-- LIST VIEW -->
    <div v-if="loading" class="flex justify-center items-center py-12">
      <AppSpinner size="lg" />
    </div>

    <div v-else-if="contentStore.careers.length === 0" class="p-12 text-center text-mid font-body">
      No job listings found. Click "Post New Role +" to add one.
    </div>

    <div v-else class="grid grid-cols-1 gap-4 font-body text-sm text-charcoal">
      <div
        v-for="role in contentStore.careers"
        :key="role.id"
        class="bg-white border border-border p-5 rounded-xl shadow-xs hover:shadow-sm hover:border-electric-blue/30 transition-all duration-200"
      >
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <!-- Main Details -->
          <div class="space-y-1.5 min-w-0">
            <div class="flex flex-wrap items-center gap-3">
              <h4 class="text-base font-display font-bold text-navy">{{ role.title }}</h4>
              
              <!-- Active Badge -->
              <span
                class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold"
                :class="role.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-50 text-slate-500 border border-slate-200'"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="role.active ? 'bg-emerald-500' : 'bg-slate-400'"></span>
                {{ role.active ? 'Active' : 'Archived' }}
              </span>
            </div>
            
            <p class="text-xs text-charcoal/70 font-medium">
              {{ role.department }} &middot; {{ role.location }} &middot; {{ role.type }}
              <span v-if="role.salaryRange"> &middot; {{ role.salaryRange }}</span>
            </p>
            
            <p v-if="role.deadline" class="text-[11px] text-mid font-semibold">
              Deadline: {{ formatDate(role.deadline) }}
            </p>
          </div>

          <!-- Action Buttons -->
          <div class="flex items-center gap-3 flex-shrink-0">
            <!-- View Applications Link -->
            <button
              type="button"
              class="text-xs font-semibold text-electric-blue hover:underline flex items-center gap-1 cursor-pointer focus:outline-none"
              @click="viewApplications(role)"
            >
              <UsersIcon class="w-4 h-4" /> View applications
            </button>
            
            <div class="flex items-center gap-1">
              <!-- Active/Archive Toggle -->
              <button
                type="button"
                class="p-2 text-charcoal hover:text-electric-blue hover:bg-mist rounded cursor-pointer transition-colors"
                :title="role.active ? 'Archive Role' : 'Activate Role'"
                @click="toggleActiveState(role)"
              >
                <ArchiveIcon v-if="role.active" class="w-4 h-4" />
                <CheckIcon v-else class="w-4 h-4" />
              </button>
              
              <!-- Edit -->
              <button
                type="button"
                class="p-2 text-charcoal hover:text-electric-blue hover:bg-mist rounded cursor-pointer transition-colors"
                title="Edit Listing"
                @click="openEditRoleModal(role)"
              >
                <PenIcon class="w-4 h-4" />
              </button>
              
              <!-- Delete -->
              <button
                type="button"
                class="p-2 text-charcoal hover:text-red-500 hover:bg-red-50 rounded cursor-pointer transition-colors"
                title="Delete Listing"
                @click="triggerDelete(role)"
              >
                <TrashIcon class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- CAREER EDITOR MODAL -->
    <AppModal
      v-model="editorOpen"
      :title="editingRole ? 'Edit Job Listing' : 'Post New Role'"
      size="xl"
    >
      <form @submit.prevent="saveRole" class="space-y-6 font-body text-sm text-charcoal">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Left fields -->
          <div class="space-y-4">
            <!-- Role Title -->
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Role Title *</label>
              <input
                v-model="form.title"
                type="text"
                required
                placeholder="Software Engineer..."
                class="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue"
                @change="markDirty"
              />
            </div>

            <!-- Department (datalist) -->
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Department *</label>
              <input
                v-model="form.department"
                type="text"
                required
                list="departments"
                placeholder="e.g. Engineering..."
                class="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue"
                @change="markDirty"
              />
              <datalist id="departments">
                <option value="Engineering" />
                <option value="Design" />
                <option value="Product" />
                <option value="Operations" />
                <option value="Marketing" />
              </datalist>
            </div>

            <!-- Location -->
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Location *</label>
              <input
                v-model="form.location"
                type="text"
                required
                class="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue"
                @change="markDirty"
              />
            </div>

            <!-- Employment Type -->
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Employment Type *</label>
              <select
                v-model="form.type"
                required
                class="w-full px-3 py-2 border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue"
                @change="markDirty"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Remote">Remote</option>
              </select>
            </div>
          </div>

          <!-- Right fields -->
          <div class="space-y-4">
            <!-- Salary Range -->
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Salary Range</label>
              <input
                v-model="form.salaryRange"
                type="text"
                placeholder="e.g. £60,000–£75,000"
                class="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue"
                @change="markDirty"
              />
            </div>

            <!-- Deadline -->
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Application Deadline</label>
              <input
                v-model="form.deadline"
                type="date"
                class="w-full px-3 py-2 border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue"
                @change="markDirty"
              />
            </div>

            <!-- Active Toggle -->
            <div>
              <label class="block text-xs font-bold text-navy mb-2">Status</label>
              <div class="flex items-center gap-6">
                <label class="flex items-center gap-2 text-sm text-charcoal font-semibold cursor-pointer">
                  <input
                    v-model="form.active"
                    type="radio"
                    :value="true"
                    class="text-electric-blue focus:ring-electric-blue border-border"
                    @change="markDirty"
                  />
                  Active
                </label>
                <label class="flex items-center gap-2 text-sm text-charcoal font-semibold cursor-pointer">
                  <input
                    v-model="form.active"
                    type="radio"
                    :value="false"
                    class="text-electric-blue focus:ring-electric-blue border-border"
                    @change="markDirty"
                  />
                  Archived
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- Role Description -->
        <div class="space-y-2">
          <label class="block text-xs font-bold text-navy">Role Description *</label>
          <AppRichTextEditor
            v-model="form.description"
            placeholder="Introduce the team, role objective, work culture..."
            toolbar-mode="full"
            min-height="220px"
            @update:modelValue="markDirty"
          />
        </div>

        <!-- Responsibilities Dynamic List -->
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <label class="block text-xs font-bold text-navy">Responsibilities</label>
            <button
              type="button"
              class="text-xs font-bold text-electric-blue hover:underline focus:outline-none cursor-pointer"
              @click="addResponsibility"
            >
              + Add responsibility
            </button>
          </div>
          
          <div v-if="responsibilities.length === 0" class="text-xs text-mid italic">
            No responsibilities added yet.
          </div>
          
          <div v-else class="space-y-2">
            <div
              v-for="(_, idx) in responsibilities"
              :key="idx"
              class="flex items-center gap-2"
            >
              <input
                v-model="responsibilities[idx]"
                type="text"
                placeholder="Responsibility detail..."
                class="flex-1 px-3 py-1.5 text-xs border border-border rounded-lg focus:outline-none focus:border-electric-blue"
                @input="markDirty"
              />
              
              <!-- Up/Down arrows -->
              <button
                type="button"
                class="p-1 hover:bg-mist rounded cursor-pointer disabled:opacity-30"
                :disabled="idx === 0"
                @click="moveResponsibility(idx, 'up')"
              >
                <ChevronUpIcon class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                class="p-1 hover:bg-mist rounded cursor-pointer disabled:opacity-30"
                :disabled="idx === responsibilities.length - 1"
                @click="moveResponsibility(idx, 'down')"
              >
                <ChevronDownIcon class="w-3.5 h-3.5" />
              </button>
              
              <!-- Delete -->
              <button
                type="button"
                class="p-1 text-charcoal hover:text-red-500 hover:bg-red-50 rounded cursor-pointer"
                @click="removeResponsibility(idx)"
              >
                <XIcon class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <!-- Requirements Dynamic List -->
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <label class="block text-xs font-bold text-navy">Requirements</label>
            <button
              type="button"
              class="text-xs font-bold text-electric-blue hover:underline focus:outline-none cursor-pointer"
              @click="addRequirement"
            >
              + Add requirement
            </button>
          </div>
          
          <div v-if="requirements.length === 0" class="text-xs text-mid italic">
            No requirements added yet.
          </div>
          
          <div v-else class="space-y-2">
            <div
              v-for="(_, idx) in requirements"
              :key="idx"
              class="flex items-center gap-2"
            >
              <input
                v-model="requirements[idx]"
                type="text"
                placeholder="Requirement detail..."
                class="flex-1 px-3 py-1.5 text-xs border border-border rounded-lg focus:outline-none focus:border-electric-blue"
                @input="markDirty"
              />
              
              <!-- Up/Down arrows -->
              <button
                type="button"
                class="p-1 hover:bg-mist rounded cursor-pointer disabled:opacity-30"
                :disabled="idx === 0"
                @click="moveRequirement(idx, 'up')"
              >
                <ChevronUpIcon class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                class="p-1 hover:bg-mist rounded cursor-pointer disabled:opacity-30"
                :disabled="idx === requirements.length - 1"
                @click="moveRequirement(idx, 'down')"
              >
                <ChevronDownIcon class="w-3.5 h-3.5" />
              </button>
              
              <!-- Delete -->
              <button
                type="button"
                class="p-1 text-charcoal hover:text-red-500 hover:bg-red-50 rounded cursor-pointer"
                @click="removeRequirement(idx)"
              >
                <XIcon class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </form>

      <template #footer>
        <AppButton variant="ghost" size="sm" @click="closeEditor">
          Cancel
        </AppButton>
        <AppButton
          variant="electric-blue"
          size="sm"
          :loading="saving"
          @click="saveRole"
        >
          Save Listing
        </AppButton>
      </template>
    </AppModal>

    <!-- VIEW APPLICATIONS MODAL -->
    <AppModal
      v-model="applicationsModalOpen"
      :title="`Applications: ${selectedRoleTitle}`"
      size="lg"
    >
      <div v-if="loadingApplications" class="flex justify-center items-center py-8">
        <AppSpinner size="md" />
      </div>
      
      <div v-else-if="applications.length === 0" class="text-center py-8 text-mid italic font-body">
        No applications submitted for this role yet.
      </div>
      
      <div v-else class="space-y-4 font-body max-h-[60vh] overflow-y-auto pr-1">
        <div
          v-for="app in applications"
          :key="app.id"
          class="border border-border p-4 rounded-lg bg-mist/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div class="space-y-1">
            <h5 class="font-bold text-navy">{{ app.name }}</h5>
            <p class="text-xs text-charcoal/70">Email: <a :href="`mailto:${app.email}`" class="text-electric-blue hover:underline">{{ app.email }}</a></p>
            <p class="text-xs text-charcoal/70">Phone: {{ app.phone }}</p>
            <p v-if="app.linkedinUrl" class="text-xs text-charcoal/70 truncate max-w-sm">
              LinkedIn: <a :href="app.linkedinUrl" target="_blank" class="text-electric-blue hover:underline">{{ app.linkedinUrl }}</a>
            </p>
            <p class="text-[10px] text-mid">Applied on: {{ formatDate(app.createdAt) }}</p>
          </div>
          
          <div class="flex sm:flex-col gap-2 flex-shrink-0">
            <a
              v-if="app.cvUrl"
              :href="app.cvUrl"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-navy hover:bg-electric-blue text-white rounded text-xs font-semibold select-none cursor-pointer transition-colors"
            >
              <DownloadIcon class="w-3.5 h-3.5" /> Resume / CV
            </a>
            <a
              v-if="app.coverLetterUrl"
              :href="app.coverLetterUrl"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 border border-navy text-navy hover:bg-mist rounded text-xs font-semibold select-none cursor-pointer transition-colors"
            >
              <DownloadIcon class="w-3.5 h-3.5" /> Cover Letter
            </a>
          </div>
        </div>
      </div>
    </AppModal>

    <!-- DELETE CONFIRMATION MODAL -->
    <AppModal
      v-model="deleteModalOpen"
      title="Delete Job Listing"
      size="sm"
    >
      <div class="space-y-4">
        <p class="text-sm text-charcoal">
          Delete role listing <strong>'{{ activeDeleteTitle }}'</strong>? This operation cannot be undone.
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
          Delete
        </AppButton>
      </template>
    </AppModal>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import {
  Pen as PenIcon,
  Trash as TrashIcon,
  Users as UsersIcon,
  Archive as ArchiveIcon,
  Check as CheckIcon,
  Download as DownloadIcon,
  X as XIcon,
  ChevronUp as ChevronUpIcon,
  ChevronDown as ChevronDownIcon
} from 'lucide-vue-next'
import { db } from '@/firebase/config'
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where
} from 'firebase/firestore'
import { useContentStore } from '@/stores/content'
import { useToast } from '@/composables/useToast'
import { logActivity } from '@/composables/useAuditLog'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import AppButton from '@/components/common/AppButton.vue'
import AppModal from '@/components/common/AppModal.vue'
import AppSpinner from '@/components/common/AppSpinner.vue'
import AppRichTextEditor from '@/components/common/AppRichTextEditor.vue'
import type { CareerListing, JobApplication } from '@/types'

const contentStore = useContentStore()
const { toast } = useToast()

const loading = ref(false)
const editorOpen = ref(false)
const editingRole = ref<CareerListing | null>(null)
const saving = ref(false)

// Dynamic arrays for dynamic text lists
const responsibilities = ref<string[]>([])
const requirements = ref<string[]>([])

// Dirty tracking
const hasUnsavedChanges = ref(false)

function markDirty() {
  hasUnsavedChanges.value = true
}

// Applications list state
const applications = ref<JobApplication[]>([])
const loadingApplications = ref(false)
const applicationsModalOpen = ref(false)
const selectedRoleTitle = ref('')

// Deletion state
const deleteModalOpen = ref(false)
const activeDeleteId = ref('')
const activeDeleteTitle = ref('')
const deleting = ref(false)

// Form states
const form = ref({
  title: '',
  department: '',
  location: 'Bristol, UK (Remote-friendly)',
  type: 'Full-time' as any,
  salaryRange: '',
  deadline: '',
  description: '',
  active: true
})

// General Fetching
async function fetchCareers() {
  loading.value = true
  try {
    await contentStore.fetchCareers()
  } catch (err) {
    console.error('Failed to load career listings:', err)
  } finally {
    loading.value = false
  }
}

// Helpers
function formatDate(timestamp: any) {
  if (!timestamp) return ''
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function timestampToDateInputString(timestamp: any) {
  if (!timestamp) return ''
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
  return date.toISOString().split('T')[0]
}

// Edit and modal setup
function openNewRoleModal() {
  editingRole.value = null
  hasUnsavedChanges.value = false
  
  form.value = {
    title: '',
    department: '',
    location: 'Bristol, UK (Remote-friendly)',
    type: 'Full-time',
    salaryRange: '',
    deadline: '',
    description: '',
    active: true
  }
  responsibilities.value = []
  requirements.value = []
  
  editorOpen.value = true
}

function openEditRoleModal(role: CareerListing) {
  editingRole.value = role
  hasUnsavedChanges.value = false
  
  form.value = {
    title: role.title,
    department: role.department,
    location: role.location,
    type: role.type,
    salaryRange: role.salaryRange || '',
    deadline: timestampToDateInputString(role.deadline),
    description: role.description || '',
    active: role.active !== undefined ? role.active : true
  }
  responsibilities.value = role.responsibilities ? [...role.responsibilities] : []
  requirements.value = role.requirements ? [...role.requirements] : []
  
  editorOpen.value = true
}

function closeEditor() {
  if (hasUnsavedChanges.value) {
    const confirmClose = window.confirm('You have unsaved changes. Discard anyway?')
    if (!confirmClose) return
  }
  editorOpen.value = false
}

// Intercept router navigation for dirty edits
onBeforeRouteLeave((_to, _from, next) => {
  if (editorOpen.value && hasUnsavedChanges.value) {
    const confirmed = window.confirm('You have unsaved changes. Leave anyway?')
    confirmed ? next() : next(false)
  } else {
    next()
  }
})

// Dynamic list handlers
function addResponsibility() {
  responsibilities.value.push('')
  markDirty()
}

function removeResponsibility(idx: number) {
  responsibilities.value.splice(idx, 1)
  markDirty()
}

function moveResponsibility(idx: number, direction: 'up' | 'down') {
  const target = direction === 'up' ? idx - 1 : idx + 1
  if (target < 0 || target >= responsibilities.value.length) return
  const temp = responsibilities.value[idx]
  responsibilities.value[idx] = responsibilities.value[target]
  responsibilities.value[target] = temp
  markDirty()
}

function addRequirement() {
  requirements.value.push('')
  markDirty()
}

function removeRequirement(idx: number) {
  requirements.value.splice(idx, 1)
  markDirty()
}

function moveRequirement(idx: number, direction: 'up' | 'down') {
  const target = direction === 'up' ? idx - 1 : idx + 1
  if (target < 0 || target >= requirements.value.length) return
  const temp = requirements.value[idx]
  requirements.value[idx] = requirements.value[target]
  requirements.value[target] = temp
  markDirty()
}

// Applications viewer
async function viewApplications(role: CareerListing) {
  selectedRoleTitle.value = role.title
  loadingApplications.value = true
  applicationsModalOpen.value = true
  applications.value = []
  try {
    const q = query(collection(db, 'applications'), where('careerId', '==', role.id))
    const snap = await getDocs(q)
    applications.value = snap.docs
      .map(d => ({ id: d.id, ...d.data() } as unknown as JobApplication))
      .sort((a, b) => {
        const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : (a.createdAt ? new Date(a.createdAt as any).getTime() : 0)
        const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : (b.createdAt ? new Date(b.createdAt as any).getTime() : 0)
        return timeB - timeA
      })
  } catch (err: any) {
    console.error('Failed to load applications:', err)
    toast.error('Failed to retrieve applications.')
  } finally {
    loadingApplications.value = false
  }
}

// Inline toggle active/archived state
async function toggleActiveState(role: CareerListing) {
  try {
    const nextState = !role.active
    await updateDoc(doc(db, 'careers', role.id), {
      active: nextState,
      updatedAt: new Date()
    })
    await logActivity(
      nextState ? 'publish' : 'archive',
      'career',
      role.id,
      role.title,
      nextState ? 'Activated career listing' : 'Archived career listing'
    )
    toast.success(nextState ? 'Job listing activated.' : 'Job listing archived.')
    await fetchCareers()
  } catch (err) {
    console.error('Failed to toggle active state:', err)
    toast.error('Failed to update listing state.')
  }
}

// Delete action
function triggerDelete(role: CareerListing) {
  activeDeleteId.value = role.id
  activeDeleteTitle.value = role.title
  deleteModalOpen.value = true
}

async function confirmDelete() {
  deleting.value = true
  try {
    await deleteDoc(doc(db, 'careers', activeDeleteId.value))
    await logActivity('delete', 'career', activeDeleteId.value, activeDeleteTitle.value, 'Deleted career listing permanently')
    toast.success('Job listing deleted successfully.')
    deleteModalOpen.value = false
    await fetchCareers()
  } catch (err) {
    console.error('Failed to delete role:', err)
    toast.error('Failed to delete job listing.')
  } finally {
    deleting.value = false
  }
}

// Saving Career
async function saveRole() {
  if (!form.value.title.trim() || !form.value.department.trim() || !form.value.location.trim() || !form.value.description.trim()) {
    toast.error('Please fill out all required fields.')
    return
  }

  saving.value = true
  try {
    const deadlineVal = form.value.deadline ? new Date(form.value.deadline) : null
    
    // Clean lists from empty values
    const cleanedResponsibilities = responsibilities.value.map(r => r.trim()).filter(Boolean)
    const cleanedRequirements = requirements.value.map(r => r.trim()).filter(Boolean)

    const roleData = {
      title: form.value.title.trim(),
      department: form.value.department.trim(),
      location: form.value.location.trim(),
      type: form.value.type,
      salaryRange: form.value.salaryRange.trim() || null,
      deadline: deadlineVal,
      description: form.value.description.trim(),
      responsibilities: cleanedResponsibilities,
      requirements: cleanedRequirements,
      active: form.value.active,
      updatedAt: new Date()
    }

    if (editingRole.value) {
      await updateDoc(doc(db, 'careers', editingRole.value.id), roleData)
      await logActivity('update', 'career', editingRole.value.id, roleData.title, 'Updated career listing details')
      toast.success('Job listing updated successfully.')
    } else {
      const docRef = await addDoc(collection(db, 'careers'), {
        ...roleData,
        createdAt: new Date()
      })
      await logActivity('create', 'career', docRef.id, roleData.title, 'Created new career listing')
      toast.success('Job listing posted successfully.')
    }

    hasUnsavedChanges.value = false
    editorOpen.value = false
    await fetchCareers()
  } catch (err) {
    console.error('Failed to save role:', err)
    toast.error('Failed to save listing. Please try again.')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchCareers()
})
</script>
