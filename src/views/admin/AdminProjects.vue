<template>
  <AdminLayout title="Projects">
    <template #header-actions>
      <AppButton
        variant="electric-blue"
        size="sm"
        @click="openNewProjectModal"
      >
        Add Project +
      </AppButton>
    </template>

    <!-- LIST VIEW (Grouped by Category) -->
    <div v-if="loading" class="flex justify-center items-center py-12">
      <AppSpinner size="lg" />
    </div>
    
    <div v-else-if="contentStore.categories.length === 0" class="p-12 text-center text-mid font-body">
      No categories found. Create a category in the "Categories" tab first.
    </div>

    <div v-else class="space-y-8 font-body">
      <div
        v-for="cat in sortedCategories"
        :key="cat.id"
        class="space-y-3"
      >
        <!-- Category Header -->
        <div class="flex items-center gap-2 border-b border-border pb-2">
          <span class="text-xl">{{ cat.icon }}</span>
          <h3 class="text-lg font-display font-bold text-navy">{{ cat.name }}</h3>
          <span class="text-xs bg-mist text-charcoal/70 px-2 py-0.5 rounded-full font-bold">
            {{ getProjectsByCategory(cat.id).length }} projects
          </span>
        </div>

        <!-- Collapsible drag list -->
        <div
          v-if="getProjectsByCategory(cat.id).length === 0"
          class="bg-white/50 border border-dashed border-border rounded-xl p-8 text-center text-sm text-mid"
        >
          No projects in this category yet.
        </div>
        
        <div
          v-else
          class="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div
            v-for="(proj, idx) in getProjectsByCategory(cat.id)"
            :key="proj.id"
            draggable="true"
            class="bg-white border border-border p-4 rounded-xl shadow-xs flex items-center justify-between gap-4 cursor-grab active:cursor-grabbing hover:border-electric-blue/50 hover:shadow-sm transition-all duration-200"
            @dragstart="onDragStart($event, idx, cat.id)"
            @dragover.prevent="onDragOver"
            @drop="onDrop($event, idx, cat.id)"
          >
            <div class="flex items-center gap-4 min-w-0">
              <!-- Reorder Icon Indicator -->
              <span class="text-mid cursor-grab flex-shrink-0">
                <MenuIcon class="w-4 h-4" />
              </span>

              <!-- Image -->
              <img
                v-if="proj.imageUrl"
                :src="proj.imageUrl"
                alt=""
                class="w-12 h-12 object-cover rounded bg-mist flex-shrink-0"
              />
              <div v-else class="w-12 h-12 bg-mist rounded flex items-center justify-center text-[10px] text-mid flex-shrink-0">
                No img
              </div>

              <!-- Title & Website -->
              <div class="min-w-0">
                <h4 class="text-sm font-semibold text-navy truncate">{{ proj.title }}</h4>
                <p v-if="proj.websiteUrl" class="text-xs text-electric-blue truncate max-w-[180px] sm:max-w-xs">
                  {{ proj.websiteUrl }}
                </p>
                <p v-else class="text-[10px] text-mid">
                  No URL
                </p>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex items-center gap-1 flex-shrink-0">
              <button
                type="button"
                class="p-1.5 text-charcoal hover:text-electric-blue hover:bg-mist rounded cursor-pointer transition-colors"
                title="Edit Project"
                @click="openEditProjectModal(proj)"
              >
                <PenIcon class="w-4 h-4" />
              </button>
              <button
                type="button"
                class="p-1.5 text-charcoal hover:text-red-500 hover:bg-red-50 rounded cursor-pointer transition-colors"
                title="Delete Project"
                @click="triggerDelete(proj)"
              >
                <TrashIcon class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- PROJECT EDITOR MODAL -->
    <AppModal
      v-model="editorOpen"
      :title="editingProject ? 'Edit Project' : 'Add Project'"
      size="xl"
    >
      <form @submit.prevent="saveProject" class="space-y-6 font-body text-sm text-charcoal">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <!-- Left side fields -->
          <div class="space-y-4">
            <!-- Title -->
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Title *</label>
              <input
                v-model="form.title"
                type="text"
                required
                placeholder="Project title..."
                class="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue"
              />
            </div>

            <!-- Category -->
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Category *</label>
              <select
                v-model="form.category"
                required
                class="w-full px-3 py-2 border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue"
              >
                <option value="">Select category...</option>
                <option
                  v-for="cat in contentStore.categories"
                  :key="cat.id"
                  :value="cat.id"
                >
                  {{ cat.name }}
                </option>
              </select>
              <div class="pt-1">
                <button
                  v-if="!showNewCategoryInput"
                  type="button"
                  class="text-xs text-electric-blue hover:underline cursor-pointer focus:outline-none"
                  @click="showNewCategoryInput = true"
                >
                  + Create new category
                </button>
                <div v-else class="flex gap-2 pt-1">
                  <input
                    v-model="newCategoryName"
                    type="text"
                    placeholder="New category..."
                    class="flex-1 px-2.5 py-1 text-xs border border-border rounded focus:outline-none focus:border-electric-blue"
                    @keyup.enter="createInlineCategory"
                  />
                  <button
                    type="button"
                    class="px-2 py-1 bg-electric-blue text-white text-xs font-semibold rounded hover:bg-navy transition-colors cursor-pointer"
                    @click="createInlineCategory"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    class="px-2 py-1 bg-mist text-charcoal text-xs font-semibold rounded hover:bg-border transition-colors cursor-pointer"
                    @click="showNewCategoryInput = false"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>

            <!-- Short Description -->
            <div>
              <div class="flex justify-between text-xs font-bold text-navy mb-1">
                <span>Short Description *</span>
                <span class="text-charcoal/70">{{ form.shortDescription.length }}/160</span>
              </div>
              <textarea
                v-model="form.shortDescription"
                required
                rows="2"
                maxlength="160"
                placeholder="Brief summary for project card..."
                class="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:border-electric-blue resize-none"
              ></textarea>
            </div>

            <!-- Links -->
            <div class="space-y-3">
              <label class="block text-xs font-bold text-navy">External Links</label>
              <div>
                <input
                  v-model="form.websiteUrl"
                  type="url"
                  placeholder="Website URL (e.g. https://...)"
                  class="w-full px-3 py-1.5 text-xs border border-border rounded-lg focus:outline-none focus:border-electric-blue"
                />
              </div>
              <div>
                <input
                  v-model="form.appStoreUrl"
                  type="url"
                  placeholder="iOS App Store URL"
                  class="w-full px-3 py-1.5 text-xs border border-border rounded-lg focus:outline-none focus:border-electric-blue"
                />
              </div>
              <div>
                <input
                  v-model="form.playStoreUrl"
                  type="url"
                  placeholder="Google Play Store URL"
                  class="w-full px-3 py-1.5 text-xs border border-border rounded-lg focus:outline-none focus:border-electric-blue"
                />
              </div>
            </div>
          </div>

          <!-- Right side fields -->
          <div class="space-y-4">
            <!-- Image upload -->
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Project Image *</label>
              <div
                class="border-2 border-dashed border-border rounded-xl p-4 bg-mist/10 hover:bg-mist/20 flex flex-col items-center justify-center cursor-pointer transition-all duration-200"
                @dragover.prevent
                @drop.prevent="onImageDrop"
                @click="triggerImageSelect"
              >
                <input
                  ref="imageInput"
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="onImageSelect"
                />

                <div v-if="uploadingImage" class="flex flex-col items-center gap-1.5 py-4">
                  <AppSpinner size="sm" />
                  <p class="text-xs text-mid">Uploading to Storage...</p>
                </div>
                <div v-else-if="form.imageUrl" class="relative group w-full max-h-40 overflow-hidden rounded-lg">
                  <img
                    :src="form.imageUrl"
                    alt="Preview"
                    class="w-full h-auto object-cover max-h-40"
                  />
                  <div class="absolute inset-0 bg-navy/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <p class="text-white text-xs font-semibold flex items-center gap-1">
                      <UploadCloudIcon class="w-4 h-4" /> Replace Image
                    </p>
                  </div>
                  <button
                    type="button"
                    class="absolute top-1.5 right-1.5 bg-red-500 text-white rounded-full p-1 shadow hover:bg-red-600 focus:outline-none cursor-pointer"
                    @click.stop="form.imageUrl = ''"
                  >
                    <XIcon class="w-3 h-3" />
                  </button>
                </div>
                <div v-else class="text-center py-4 space-y-1.5">
                  <UploadCloudIcon class="mx-auto w-6 h-6 text-mid" />
                  <p class="text-xs text-charcoal/80">
                    <span class="text-electric-blue font-semibold">Click to upload</span> or drag image
                  </p>
                  <p class="text-[10px] text-mid">PNG, JPG, or WEBP up to 5MB</p>
                </div>
              </div>
            </div>

            <!-- Display Order -->
            <div>
              <label class="block text-xs font-bold text-navy mb-1">Display Order</label>
              <input
                v-model.number="form.order"
                type="number"
                min="0"
                class="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue"
              />
              <p class="text-[10px] text-mid pt-1">Determines sort order within the selected category.</p>
            </div>
          </div>
        </div>

        <!-- Full Description -->
        <div class="space-y-2">
          <label class="block text-xs font-bold text-navy">Full Description *</label>
          <AppRichTextEditor
            v-model="form.fullDescription"
            placeholder="Add detailed details, stats, deliverables..."
            toolbar-mode="simple"
            min-height="220px"
          />
        </div>
      </form>

      <template #footer>
        <AppButton variant="ghost" size="sm" @click="editorOpen = false">
          Cancel
        </AppButton>
        <AppButton
          variant="electric-blue"
          size="sm"
          :loading="saving"
          @click="saveProject"
        >
          Save Project
        </AppButton>
      </template>
    </AppModal>

    <!-- DELETE CONFIRMATION MODAL -->
    <AppModal
      v-model="deleteModalOpen"
      title="Delete Project"
      size="sm"
    >
      <div class="space-y-4">
        <p class="text-sm text-charcoal">
          Delete project <strong>'{{ activeDeleteTitle }}'</strong>? This operation cannot be undone.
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
import { ref, computed, onMounted } from 'vue'
import {
  Menu as MenuIcon,
  Pen as PenIcon,
  Trash as TrashIcon,
  UploadCloud as UploadCloudIcon,
  X as XIcon
} from 'lucide-vue-next'
import { db, storage } from '@/firebase/config'
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch
} from 'firebase/firestore'
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'
import { useContentStore } from '@/stores/content'
import { useToast } from '@/composables/useToast'
import { logActivity } from '@/composables/useAuditLog'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import AppButton from '@/components/common/AppButton.vue'
import AppModal from '@/components/common/AppModal.vue'
import AppSpinner from '@/components/common/AppSpinner.vue'
import AppRichTextEditor from '@/components/common/AppRichTextEditor.vue'
import type { Project } from '@/types'

const contentStore = useContentStore()
const { toast } = useToast()

const loading = ref(false)
const editorOpen = ref(false)
const editingProject = ref<Project | null>(null)
const saving = ref(false)

// Inline category creation in editor
const showNewCategoryInput = ref(false)
const newCategoryName = ref('')

// File upload reference
const imageInput = ref<HTMLInputElement | null>(null)
const uploadingImage = ref(false)

// Delete state
const deleteModalOpen = ref(false)
const activeDeleteId = ref('')
const activeDeleteTitle = ref('')
const deleting = ref(false)

// Form structure
const form = ref({
  title: '',
  category: '',
  shortDescription: '',
  fullDescription: '',
  imageUrl: '',
  websiteUrl: '',
  appStoreUrl: '',
  playStoreUrl: '',
  order: 0
})

// Sort categories by display order
const sortedCategories = computed(() => {
  return [...contentStore.categories].sort((a, b) => a.order - b.order)
})

function getProjectsByCategory(catId: string) {
  return contentStore.projects
    .filter(p => p.category === catId)
    .sort((a, b) => a.order - b.order)
}

// Drag & Drop Sorting within category
const dragItem = ref<{ index: number; categoryId: string } | null>(null)

function onDragStart(event: DragEvent, index: number, categoryId: string) {
  event.dataTransfer?.setData('text/plain', index.toString())
  dragItem.value = { index, categoryId }
}

function onDragOver(event: DragEvent) {
  event.preventDefault()
}

async function onDrop(_event: DragEvent, dropIndex: number, targetCategoryId: string) {
  if (!dragItem.value || dragItem.value.categoryId !== targetCategoryId) return
  
  const fromIndex = dragItem.value.index
  const toIndex = dropIndex
  
  if (fromIndex === toIndex) return
  
  const catProjects = getProjectsByCategory(targetCategoryId)
  const [moved] = catProjects.splice(fromIndex, 1)
  catProjects.splice(toIndex, 0, moved)
  
  try {
    const batch = writeBatch(db)
    catProjects.forEach((proj, idx) => {
      batch.update(doc(db, 'projects', proj.id), { order: idx })
    })
    await batch.commit()
    await logActivity('update', 'project', targetCategoryId, 'Projects reordered', `Reordered projects inside category ${targetCategoryId}`)
    toast.success('Projects reordered successfully.')
    await fetchProjects()
  } catch (err: any) {
    console.error('Failed to save project sort order:', err)
    toast.error('Failed to save reorder changes.')
  } finally {
    dragItem.value = null
  }
}

// Fetch Projects from database
async function fetchProjects() {
  loading.value = true
  try {
    await contentStore.fetchProjects()
  } catch (err) {
    console.error('Failed to load projects:', err)
  } finally {
    loading.value = false
  }
}

// Form Operations
function openNewProjectModal() {
  editingProject.value = null
  showNewCategoryInput.value = false
  newCategoryName.value = ''
  
  form.value = {
    title: '',
    category: '',
    shortDescription: '',
    fullDescription: '',
    imageUrl: '',
    websiteUrl: '',
    appStoreUrl: '',
    playStoreUrl: '',
    order: contentStore.projects.length
  }
  
  editorOpen.value = true
}

function openEditProjectModal(proj: Project) {
  editingProject.value = proj
  showNewCategoryInput.value = false
  newCategoryName.value = ''
  
  form.value = {
    title: proj.title,
    category: proj.category,
    shortDescription: proj.shortDescription,
    fullDescription: proj.fullDescription || '',
    imageUrl: proj.imageUrl || '',
    websiteUrl: proj.websiteUrl || '',
    appStoreUrl: proj.appStoreUrl || '',
    playStoreUrl: proj.playStoreUrl || '',
    order: proj.order
  }
  
  editorOpen.value = true
}

// Inline Category Setup
async function createInlineCategory() {
  if (!newCategoryName.value.trim()) return
  try {
    const name = newCategoryName.value.trim()
    const slug = name.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^\w-]/g, '')
    const docRef = await addDoc(collection(db, 'categories'), {
      name,
      slug,
      icon: '📂',
      order: contentStore.categories.length + 1
    })
    await logActivity('create', 'category', docRef.id, name, 'Created new category inline from project editor')
    await contentStore.fetchCategories()
    form.value.category = docRef.id
    newCategoryName.value = ''
    showNewCategoryInput.value = false
    toast.success('Category created.')
  } catch (err) {
    console.error('Failed to create category:', err)
    toast.error('Failed to add category.')
  }
}

// Image upload methods
function triggerImageSelect() {
  imageInput.value?.click()
}

async function uploadImageFile(file: File) {
  if (file.size > 5 * 1024 * 1024) {
    toast.error('Image size exceeds 5MB limit.')
    return
  }
  uploadingImage.value = true
  try {
    const id = editingProject.value ? editingProject.value.id : Math.random().toString(36).substring(2, 9)
    const imgRef = storageRef(storage, `projects/${id}/${file.name}`)
    await uploadBytes(imgRef, file)
    const url = await getDownloadURL(imgRef)
    form.value.imageUrl = url
    toast.success('Project image uploaded successfully.')
  } catch (err) {
    console.error('Storage upload failed:', err)
    toast.error('Failed to upload image.')
  } finally {
    uploadingImage.value = false
  }
}

function onImageSelect(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    uploadImageFile(file)
  }
}

function onImageDrop(event: DragEvent) {
  const file = event.dataTransfer?.files?.[0]
  if (file) {
    uploadImageFile(file)
  }
}

// Saving Project
async function saveProject() {
  if (!form.value.title.trim() || !form.value.category || !form.value.imageUrl) {
    toast.error('Please fill out all required fields, including the image.')
    return
  }

  saving.value = true
  try {
    const projectData = {
      title: form.value.title.trim(),
      category: form.value.category,
      shortDescription: form.value.shortDescription.trim(),
      fullDescription: form.value.fullDescription.trim(),
      imageUrl: form.value.imageUrl,
      websiteUrl: form.value.websiteUrl.trim() || null,
      appStoreUrl: form.value.appStoreUrl.trim() || null,
      playStoreUrl: form.value.playStoreUrl.trim() || null,
      order: Number(form.value.order)
    }

    if (editingProject.value) {
      await updateDoc(doc(db, 'projects', editingProject.value.id), {
        ...projectData,
        updatedAt: new Date()
      })
      await logActivity('update', 'project', editingProject.value.id, projectData.title, 'Updated project details')
      toast.success('Project updated successfully.')
    } else {
      const docRef = await addDoc(collection(db, 'projects'), {
        ...projectData,
        createdAt: new Date()
      })
      await logActivity('create', 'project', docRef.id, projectData.title, 'Created new project')
      toast.success('Project created successfully.')
    }
    
    editorOpen.value = false
    await fetchProjects()
  } catch (err: any) {
    console.error('Failed to save project:', err)
    toast.error('Failed to save. Please try again.')
  } finally {
    saving.value = false
  }
}

// Deletion operations
function triggerDelete(proj: Project) {
  activeDeleteId.value = proj.id
  activeDeleteTitle.value = proj.title
  deleteModalOpen.value = true
}

async function confirmDelete() {
  deleting.value = true
  try {
    await deleteDoc(doc(db, 'projects', activeDeleteId.value))
    await logActivity('delete', 'project', activeDeleteId.value, activeDeleteTitle.value, 'Deleted project permanently')
    toast.success('Project deleted successfully.')
    deleteModalOpen.value = false
    await fetchProjects()
  } catch (err) {
    console.error('Failed to delete project:', err)
    toast.error('Failed to delete project.')
  } finally {
    deleting.value = false
  }
}

onMounted(async () => {
  await contentStore.fetchCategories()
  await fetchProjects()
})
</script>
