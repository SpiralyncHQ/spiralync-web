<template>
  <AdminLayout title="Reviews & Testimonials">
    <template #header-actions>
      <AppButton variant="electric-blue" size="sm" @click="openAddModal">
        <PlusIcon class="w-4 h-4 mr-1.5" />
        New Review
      </AppButton>
    </template>

    <div class="space-y-6 font-body text-sm text-charcoal">
      <AppCard class="p-0 border border-border overflow-hidden">
        <div v-if="loading" class="p-12 flex justify-center items-center">
          <AppSpinner size="lg" />
        </div>
        
        <div v-else-if="testimonialsList.length === 0" class="p-12 text-center text-mid">
          No reviews found. Click "New Review" to add one.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-mist/35 border-b border-border text-navy text-xs font-semibold uppercase tracking-wider select-none">
                <th class="px-6 py-4 w-12 text-center"></th>
                <th class="px-6 py-4 w-20">Avatar</th>
                <th class="px-6 py-4">Client</th>
                <th class="px-6 py-4">Company & Role</th>
                <th class="px-6 py-4 w-32">Rating</th>
                <th class="px-6 py-4">Review Preview</th>
                <th class="px-6 py-4 text-right w-28">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="(item, idx) in testimonialsList"
                :key="item.id"
                draggable="true"
                class="hover:bg-mist/10 cursor-grab active:cursor-grabbing group"
                @dragstart="onDragStart($event, idx)"
                @dragover.prevent
                @drop="onDrop($event, idx)"
              >
                <!-- Drag Handle -->
                <td class="px-6 py-4 text-center text-mid group-hover:text-charcoal transition-colors">
                  <MenuIcon class="w-4 h-4 mx-auto" />
                </td>

                <!-- Photo -->
                <td class="px-6 py-4">
                  <img
                    v-if="item.clientPhotoUrl"
                    :src="item.clientPhotoUrl"
                    :alt="item.clientName"
                    class="w-10 h-10 rounded-full object-cover bg-mist border border-border"
                  />
                  <div
                    v-else
                    class="w-10 h-10 rounded-full bg-electric-blue/10 text-electric-blue flex items-center justify-center font-bold text-xs border border-electric-blue/20"
                  >
                    {{ getInitials(item.clientName) }}
                  </div>
                </td>

                <!-- Client Name -->
                <td class="px-6 py-4 font-semibold text-navy">
                  {{ item.clientName }}
                </td>

                <!-- Company & Title -->
                <td class="px-6 py-4">
                  <span class="font-medium text-charcoal">{{ item.clientTitle }}</span>
                  <span class="text-mid"> &middot; {{ item.clientCompany }}</span>
                </td>

                <!-- Rating -->
                <td class="px-6 py-4">
                  <div class="flex gap-0.5 text-electric-blue text-sm">
                    <span v-for="i in 5" :key="i">
                      {{ i <= item.rating ? '★' : '☆' }}
                    </span>
                  </div>
                </td>

                <!-- Review Content Preview -->
                <td class="px-6 py-4 text-xs max-w-xs truncate" :title="item.review">
                  "{{ item.review }}"
                </td>

                <!-- Actions -->
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      class="p-1 text-charcoal hover:text-electric-blue hover:bg-mist rounded cursor-pointer transition-colors"
                      title="Edit Review"
                      @click="openEditModal(item)"
                    >
                      <PenIcon class="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      class="p-1 text-charcoal hover:text-red-500 hover:bg-red-50 rounded cursor-pointer transition-colors"
                      title="Delete Review"
                      @click="triggerDelete(item)"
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
    </div>

    <!-- ADD/EDIT REVIEW MODAL -->
    <AppModal
      v-model="editorOpen"
      :title="editingId ? 'Edit Testimonial' : 'New Testimonial'"
      size="md"
    >
      <form class="space-y-4" @submit.prevent="saveReview">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-2">Client Name *</label>
            <input
              v-model="form.clientName"
              type="text"
              required
              placeholder="e.g. Sarah Jenkins"
              class="w-full px-3 py-2 text-xs border border-border rounded-lg focus:outline-none focus:border-electric-blue bg-mist/20"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-2">Rating (1-5) *</label>
            <select
              v-model.number="form.rating"
              required
              class="w-full px-3 py-2 text-xs border border-border rounded-lg focus:outline-none focus:border-electric-blue bg-mist/20 cursor-pointer"
            >
              <option :value="5">5 Stars</option>
              <option :value="4">4 Stars</option>
              <option :value="3">3 Stars</option>
              <option :value="2">2 Stars</option>
              <option :value="1">1 Star</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-2">Title / Role *</label>
            <input
              v-model="form.clientTitle"
              type="text"
              required
              placeholder="e.g. CTO"
              class="w-full px-3 py-2 text-xs border border-border rounded-lg focus:outline-none focus:border-electric-blue bg-mist/20"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-2">Company Name *</label>
            <input
              v-model="form.clientCompany"
              type="text"
              required
              placeholder="e.g. Reisty Systems"
              class="w-full px-3 py-2 text-xs border border-border rounded-lg focus:outline-none focus:border-electric-blue bg-mist/20"
            />
          </div>
        </div>

        <!-- Avatar Image Upload -->
        <div>
          <label class="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-2">Client Avatar</label>
          <div class="flex items-center gap-4">
            <img
              v-if="form.clientPhotoUrl || previewPhotoUrl"
              :src="previewPhotoUrl || form.clientPhotoUrl"
              class="w-14 h-14 rounded-full object-cover bg-mist border border-border"
              alt="Avatar Preview"
            />
            <div
              v-else
              class="w-14 h-14 rounded-full bg-mist border border-border flex items-center justify-center text-mid"
            >
              <UploadIcon class="w-5 h-5" />
            </div>
            
            <div class="space-y-1">
              <input
                type="file"
                accept="image/*"
                class="hidden"
                ref="fileInput"
                @change="onFileChange"
              />
              <AppButton
                type="button"
                variant="ghost"
                size="sm"
                @click="triggerFileInput"
              >
                Upload Photo
              </AppButton>
              <p class="text-[10px] text-mid">Or insert an Unsplash URL directly below:</p>
            </div>
          </div>
          <input
            v-model="form.clientPhotoUrl"
            type="text"
            placeholder="https://images.unsplash.com/..."
            class="w-full px-3 py-2 text-xs border border-border rounded-lg focus:outline-none focus:border-electric-blue bg-mist/20 mt-2 font-mono"
          />
        </div>

        <!-- Review body -->
        <div>
          <label class="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-2">Review Content *</label>
          <textarea
            v-model="form.review"
            required
            rows="4"
            placeholder="Enter testimonial review content..."
            class="w-full px-3 py-2 text-xs border border-border rounded-lg focus:outline-none focus:border-electric-blue bg-mist/20"
          ></textarea>
        </div>
      </form>

      <template #footer>
        <AppButton variant="ghost" size="sm" @click="editorOpen = false">
          Cancel
        </AppButton>
        <AppButton
          variant="primary"
          size="sm"
          :loading="saving"
          @click="saveReview"
        >
          {{ editingId ? 'Save Changes' : 'Add Review' }}
        </AppButton>
      </template>
    </AppModal>

    <!-- DELETE CONFIRMATION MODAL -->
    <AppModal
      v-model="deleteModalOpen"
      title="Delete Review"
      size="sm"
    >
      <div class="space-y-4">
        <p class="text-sm text-charcoal">
          Are you sure you want to permanently delete the review from <strong>{{ activeDeleteName }}</strong>?
        </p>
      </div>
      <template #footer>
        <AppButton variant="ghost" size="sm" @click="deleteModalOpen = false">
          Cancel
        </AppButton>
        <AppButton
          variant="primary"
          size="sm"
          class="bg-red-500 hover:bg-red-600 border-0 text-white"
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
import {
  Plus as PlusIcon,
  Menu as MenuIcon,
  Pen as PenIcon,
  Trash as TrashIcon,
  Upload as UploadIcon
} from 'lucide-vue-next'

const fileInput = ref<HTMLInputElement | null>(null)

function triggerFileInput() {
  fileInput.value?.click()
}
import { db, storage } from '@/firebase/config'
import { collection, doc, addDoc, updateDoc, deleteDoc, getDocs, query, orderBy, writeBatch } from 'firebase/firestore'
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'
import { useToast } from '@/composables/useToast'
import { logActivity } from '@/composables/useAuditLog'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import AppButton from '@/components/common/AppButton.vue'
import AppModal from '@/components/common/AppModal.vue'
import AppCard from '@/components/common/AppCard.vue'
import AppSpinner from '@/components/common/AppSpinner.vue'
import type { Testimonial } from '@/types'

const { toast } = useToast()

const loading = ref(false)
const testimonialsList = ref<Testimonial[]>([])

// Form / Modal States
const editorOpen = ref(false)
const editingId = ref<string | null>(null)
const saving = ref(false)
const form = ref({
  clientName: '',
  clientTitle: '',
  clientCompany: '',
  clientPhotoUrl: '',
  review: '',
  rating: 5,
  order: 1
})
const selectedFile = ref<File | null>(null)
const previewPhotoUrl = ref('')

// Delete States
const deleteModalOpen = ref(false)
const activeDeleteId = ref('')
const activeDeleteName = ref('')
const deleting = ref(false)

// Drag and drop
const dragItemIndex = ref<number | null>(null)

async function fetchTestimonials() {
  loading.value = true
  try {
    const q = query(collection(db, 'testimonials'), orderBy('order', 'asc'))
    const snap = await getDocs(q)
    testimonialsList.value = snap.docs.map(d => ({
      id: d.id,
      ...d.data()
    })) as Testimonial[]
  } catch (err) {
    console.error(err)
    toast.error('Failed to load testimonials.')
  } finally {
    loading.value = false
  }
}

function openAddModal() {
  editingId.value = null
  selectedFile.value = null
  previewPhotoUrl.value = ''
  form.value = {
    clientName: '',
    clientTitle: '',
    clientCompany: '',
    clientPhotoUrl: '',
    review: '',
    rating: 5,
    order: testimonialsList.value.length + 1
  }
  editorOpen.value = true
}

function openEditModal(item: Testimonial) {
  editingId.value = item.id
  selectedFile.value = null
  previewPhotoUrl.value = ''
  form.value = {
    clientName: item.clientName,
    clientTitle: item.clientTitle,
    clientCompany: item.clientCompany,
    clientPhotoUrl: item.clientPhotoUrl || '',
    review: item.review,
    rating: item.rating,
    order: item.order || 1
  }
  editorOpen.value = true
}

function onFileChange(e: Event) {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    selectedFile.value = file
    previewPhotoUrl.value = URL.createObjectURL(file)
  }
}

async function saveReview() {
  if (!form.value.clientName.trim() || !form.value.review.trim()) {
    toast.error('Name and Review Content are required.')
    return
  }

  saving.value = true
  try {
    let finalPhotoUrl = form.value.clientPhotoUrl

    // If file uploaded, upload to firebase storage
    if (selectedFile.value) {
      const extension = selectedFile.value.name.split('.').pop()
      const path = `testimonials/${Date.now()}.${extension}`
      const fileRef = storageRef(storage, path)
      await uploadBytes(fileRef, selectedFile.value)
      finalPhotoUrl = await getDownloadURL(fileRef)
    }

    const docData = {
      clientName: form.value.clientName.trim(),
      clientTitle: form.value.clientTitle.trim(),
      clientCompany: form.value.clientCompany.trim(),
      clientPhotoUrl: finalPhotoUrl,
      review: form.value.review.trim(),
      rating: Number(form.value.rating),
      order: Number(form.value.order)
    }

    if (editingId.value) {
      await updateDoc(doc(db, 'testimonials', editingId.value), docData)
      await logActivity('update', 'testimonial' as any, editingId.value, docData.clientName, 'Updated client testimonial')
      toast.success('Testimonial updated.')
    } else {
      const docRef = await addDoc(collection(db, 'testimonials'), docData)
      await logActivity('create', 'testimonial' as any, docRef.id, docData.clientName, 'Created new client testimonial')
      toast.success('Testimonial added.')
    }

    editorOpen.value = false
    await fetchTestimonials()
  } catch (err: any) {
    console.error(err)
    toast.error(err.message || 'Failed to save review.')
  } finally {
    saving.value = false
  }
}

function triggerDelete(item: Testimonial) {
  activeDeleteId.value = item.id
  activeDeleteName.value = item.clientName
  deleteModalOpen.value = true
}

async function confirmDelete() {
  deleting.value = true
  try {
    await deleteDoc(doc(db, 'testimonials', activeDeleteId.value))
    await logActivity('delete', 'testimonial' as any, activeDeleteId.value, activeDeleteName.value, 'Deleted client testimonial')
    toast.success('Testimonial deleted.')
    deleteModalOpen.value = false
    await fetchTestimonials()
  } catch (err) {
    console.error(err)
    toast.error('Failed to delete testimonial.')
  } finally {
    deleting.value = false
  }
}

function getInitials(name: string): string {
  const parts = name.split(' ')
  return parts.map(p => p[0]).slice(0, 2).join('').toUpperCase()
}

// Drag & Drop
function onDragStart(event: DragEvent, index: number) {
  event.dataTransfer?.setData('text/plain', index.toString())
  dragItemIndex.value = index
}

async function onDrop(_event: DragEvent, toIndex: number) {
  if (dragItemIndex.value === null || dragItemIndex.value === toIndex) return

  const list = [...testimonialsList.value]
  const [moved] = list.splice(dragItemIndex.value, 1)
  list.splice(toIndex, 0, moved)

  try {
    const batch = writeBatch(db)
    list.forEach((item, idx) => {
      batch.update(doc(db, 'testimonials', item.id), { order: idx + 1 })
    })
    await batch.commit()
    await logActivity('update', 'testimonial' as any, 'all', 'Reordered testimonials', 'Reordered testimonials sorting')
    toast.success('Testimonials reordered.')
    await fetchTestimonials()
  } catch (err) {
    console.error(err)
    toast.error('Failed to update order.')
  } finally {
    dragItemIndex.value = null
  }
}

onMounted(() => {
  fetchTestimonials()
})
</script>
