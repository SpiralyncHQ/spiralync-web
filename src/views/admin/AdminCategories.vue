<template>
  <AdminLayout title="Project Categories">
    <!-- Main Content -->
    <div class="space-y-6 font-body text-sm text-charcoal">
      <AppCard class="p-0 border border-border overflow-hidden">
        <div v-if="loading" class="p-12 flex justify-center items-center">
          <AppSpinner size="lg" />
        </div>
        
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-mist/35 border-b border-border text-navy text-xs font-semibold uppercase tracking-wider select-none">
                <th class="px-6 py-4 w-12 text-center"></th>
                <th class="px-6 py-4 w-20">Icon</th>
                <th class="px-6 py-4">Name</th>
                <th class="px-6 py-4">Slug</th>
                <th class="px-6 py-4 w-28">Projects</th>
                <th class="px-6 py-4 w-24">Order</th>
                <th class="px-6 py-4 text-right w-32">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <!-- Category Rows -->
              <tr
                v-for="(cat, idx) in sortedCategories"
                :key="cat.id"
                draggable="true"
                class="hover:bg-mist/10 cursor-grab active:cursor-grabbing group"
                @dragstart="onDragStart($event, idx)"
                @dragover.prevent
                @drop="onDrop($event, idx)"
              >
                <!-- Drag handle indicator -->
                <td class="px-6 py-4 text-center text-mid group-hover:text-charcoal transition-colors">
                  <MenuIcon class="w-4 h-4 mx-auto" />
                </td>

                <!-- Icon Column -->
                <td class="px-6 py-4">
                  <span v-if="editingCategoryId !== cat.id" class="text-xl">
                    {{ cat.icon }}
                  </span>
                  <input
                    v-else
                    v-model="editingForm.icon"
                    type="text"
                    placeholder="Emoji"
                    class="w-12 px-2 py-1 text-center border border-border rounded focus:outline-none focus:border-electric-blue"
                  />
                </td>

                <!-- Name Column -->
                <td class="px-6 py-4 font-semibold text-navy">
                  <span v-if="editingCategoryId !== cat.id">
                    {{ cat.name }}
                  </span>
                  <input
                    v-else
                    v-model="editingForm.name"
                    type="text"
                    required
                    class="w-full max-w-xs px-2.5 py-1 border border-border rounded focus:outline-none focus:border-electric-blue"
                    @input="onEditingNameInput"
                  />
                </td>

                <!-- Slug Column -->
                <td class="px-6 py-4 font-mono text-xs text-charcoal/70">
                  <span v-if="editingCategoryId !== cat.id">
                    {{ cat.slug }}
                  </span>
                  <span v-else class="text-mid">
                    {{ editingForm.slug }}
                  </span>
                </td>

                <!-- Project Count -->
                <td class="px-6 py-4 font-semibold text-navy">
                  {{ getProjectCount(cat.id) }}
                </td>

                <!-- Order -->
                <td class="px-6 py-4">
                  <span v-if="editingCategoryId !== cat.id">
                    {{ cat.order }}
                  </span>
                  <input
                    v-else
                    v-model.number="editingForm.order"
                    type="number"
                    min="0"
                    class="w-16 px-2 py-1 border border-border rounded focus:outline-none focus:border-electric-blue"
                  />
                </td>

                <!-- Row Actions -->
                <td class="px-6 py-4 text-right">
                  <div v-if="editingCategoryId !== cat.id" class="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      class="p-1 text-charcoal hover:text-electric-blue hover:bg-mist rounded cursor-pointer transition-colors"
                      title="Edit Category"
                      @click="startEdit(cat)"
                    >
                      <PenIcon class="w-4 h-4" />
                    </button>
                    
                    <!-- Delete Button: Disabled if contains active projects -->
                    <button
                      type="button"
                      class="p-1 rounded transition-colors"
                      :class="getProjectCount(cat.id) > 0 ? 'text-mid/45 cursor-not-allowed' : 'text-charcoal hover:text-red-500 hover:bg-red-50 cursor-pointer'"
                      :title="getProjectCount(cat.id) > 0 ? 'Cannot delete — reassign or delete its projects first.' : 'Delete Category'"
                      :disabled="getProjectCount(cat.id) > 0"
                      @click="triggerDelete(cat)"
                    >
                      <TrashIcon class="w-4 h-4" />
                    </button>
                  </div>
                  <div v-else class="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      class="p-1 text-electric-blue hover:bg-mist rounded cursor-pointer transition-colors"
                      title="Save Changes"
                      @click="saveEdit(cat.id)"
                    >
                      <CheckIcon class="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      class="p-1 text-red-500 hover:bg-mist rounded cursor-pointer transition-colors"
                      title="Cancel Edit"
                      @click="cancelEdit"
                    >
                      <XIcon class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>

              <!-- Always-visible empty row for adding a new Category -->
              <tr class="bg-mist/10">
                <td class="px-6 py-4 text-center font-bold text-electric-blue text-base">
                  +
                </td>
                
                <!-- Icon input -->
                <td class="px-6 py-4">
                  <input
                    v-model="newCategory.icon"
                    type="text"
                    placeholder="Emoji (e.g. 💻)"
                    class="w-full px-2.5 py-1.5 border border-border rounded-lg bg-white focus:outline-none focus:border-electric-blue"
                  />
                </td>

                <!-- Name input -->
                <td class="px-6 py-4">
                  <input
                    v-model="newCategory.name"
                    type="text"
                    placeholder="New category name..."
                    class="w-full max-w-xs px-2.5 py-1.5 border border-border rounded-lg bg-white focus:outline-none focus:border-electric-blue font-semibold"
                    @input="onNewNameInput"
                  />
                </td>

                <!-- Slug preview -->
                <td class="px-6 py-4 font-mono text-xs text-mid">
                  {{ newCategory.slug || 'slug-auto' }}
                </td>

                <!-- Project Count Placeholder -->
                <td class="px-6 py-4 text-mid font-semibold select-none">
                  0
                </td>

                <!-- Order input -->
                <td class="px-6 py-4">
                  <input
                    v-model.number="newCategory.order"
                    type="number"
                    min="0"
                    placeholder="Order"
                    class="w-16 px-2.5 py-1.5 border border-border rounded-lg bg-white focus:outline-none focus:border-electric-blue"
                  />
                </td>

                <!-- Add Button -->
                <td class="px-6 py-4 text-right">
                  <AppButton
                    variant="electric-blue"
                    size="sm"
                    class="w-full max-w-[100px]"
                    @click="addCategory"
                  >
                    Add
                  </AppButton>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </AppCard>
    </div>

    <!-- DELETE CONFIRMATION MODAL -->
    <AppModal
      v-model="deleteModalOpen"
      title="Delete Category"
      size="sm"
    >
      <div class="space-y-4">
        <p class="text-sm text-charcoal">
          Are you sure you want to delete category <strong>'{{ activeDeleteTitle }}'</strong>? This action cannot be undone.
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
  Check as CheckIcon,
  X as XIcon
} from 'lucide-vue-next'
import { db } from '@/firebase/config'
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch
} from 'firebase/firestore'
import { useContentStore } from '@/stores/content'
import { useToast } from '@/composables/useToast'
import { logActivity } from '@/composables/useAuditLog'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import AppButton from '@/components/common/AppButton.vue'
import AppModal from '@/components/common/AppModal.vue'
import AppCard from '@/components/common/AppCard.vue'
import AppSpinner from '@/components/common/AppSpinner.vue'
import type { ProjectCategory } from '@/types'

const contentStore = useContentStore()
const { toast } = useToast()

const loading = ref(false)

// Inline Editing state
const editingCategoryId = ref<string | null>(null)
const editingForm = ref({
  name: '',
  icon: '',
  slug: '',
  order: 0
})

// Always-visible Add row state
const newCategory = ref({
  name: '',
  icon: '',
  slug: '',
  order: 1
})

// Single Delete state
const deleteModalOpen = ref(false)
const activeDeleteId = ref('')
const activeDeleteTitle = ref('')
const deleting = ref(false)

// Drag and drop state
const dragItemIndex = ref<number | null>(null)

// Computed categories sorted by order
const sortedCategories = computed(() => {
  return [...contentStore.categories].sort((a, b) => a.order - b.order)
})

function getProjectCount(catId: string) {
  return contentStore.projects.filter(p => p.category === catId).length
}

function generateSlug(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // remove special characters
    .replace(/[\s_]+/g, '-')   // replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, '')   // remove leading/trailing hyphens
}

// Inline input triggers for slug auto-generation
function onNewNameInput() {
  newCategory.value.slug = generateSlug(newCategory.value.name)
}

function onEditingNameInput() {
  editingForm.value.slug = generateSlug(editingForm.value.name)
}

// Inline editing functions
function startEdit(cat: ProjectCategory) {
  editingCategoryId.value = cat.id
  editingForm.value = {
    name: cat.name,
    icon: cat.icon,
    slug: cat.slug,
    order: cat.order
  }
}

function cancelEdit() {
  editingCategoryId.value = null
}

async function saveEdit(catId: string) {
  if (!editingForm.value.name.trim() || !editingForm.value.icon.trim()) {
    toast.error('Category Name and Icon are required.')
    return
  }

  try {
    await updateDoc(doc(db, 'categories', catId), {
      name: editingForm.value.name.trim(),
      icon: editingForm.value.icon.trim(),
      slug: editingForm.value.slug,
      order: Number(editingForm.value.order)
    })
    await logActivity('update', 'category', catId, editingForm.value.name.trim(), 'Updated category details')
    toast.success('Category updated successfully.')
    editingCategoryId.value = null
    await contentStore.fetchCategories()
  } catch (err: any) {
    console.error('Failed to update category:', err)
    toast.error('Failed to save category.')
  }
}

// Add new Category
async function addCategory() {
  if (!newCategory.value.name.trim() || !newCategory.value.icon.trim()) {
    toast.error('Category Name and Icon are required.')
    return
  }

  try {
    const docRef = await addDoc(collection(db, 'categories'), {
      name: newCategory.value.name.trim(),
      icon: newCategory.value.icon.trim(),
      slug: newCategory.value.slug,
      order: Number(newCategory.value.order)
    })
    await logActivity('create', 'category', docRef.id, newCategory.value.name.trim(), 'Created new category')
    toast.success('Category added successfully.')
    
    // Reset fields
    newCategory.value = {
      name: '',
      icon: '',
      slug: '',
      order: contentStore.categories.length + 2
    }
    await contentStore.fetchCategories()
  } catch (err: any) {
    console.error('Failed to add category:', err)
    toast.error('Failed to create category.')
  }
}

// Single Delete Action
function triggerDelete(cat: ProjectCategory) {
  if (getProjectCount(cat.id) > 0) return
  activeDeleteId.value = cat.id
  activeDeleteTitle.value = cat.name
  deleteModalOpen.value = true
}

async function confirmDelete() {
  deleting.value = true
  try {
    await deleteDoc(doc(db, 'categories', activeDeleteId.value))
    await logActivity('delete', 'category', activeDeleteId.value, activeDeleteTitle.value, 'Deleted category permanently')
    toast.success('Category deleted successfully.')
    deleteModalOpen.value = false
    await contentStore.fetchCategories()
  } catch (err: any) {
    console.error('Failed to delete category:', err)
    toast.error('Failed to delete category.')
  } finally {
    deleting.value = false
  }
}

// Drag & Drop Sorting
function onDragStart(event: DragEvent, index: number) {
  event.dataTransfer?.setData('text/plain', index.toString())
  dragItemIndex.value = index
}

async function onDrop(_event: DragEvent, toIndex: number) {
  if (dragItemIndex.value === null || dragItemIndex.value === toIndex) return

  const categoriesList = [...sortedCategories.value]
  const [moved] = categoriesList.splice(dragItemIndex.value, 1)
  categoriesList.splice(toIndex, 0, moved)

  try {
    const batch = writeBatch(db)
    categoriesList.forEach((cat, idx) => {
      batch.update(doc(db, 'categories', cat.id), { order: idx })
    })
    await batch.commit()
    await logActivity('update', 'category', 'all', 'Categories reordered', 'Reordered project categories list')
    toast.success('Categories order updated.')
    await contentStore.fetchCategories()
  } catch (err: any) {
    console.error('Failed to save category order:', err)
    toast.error('Failed to save sorting order.')
  } finally {
    dragItemIndex.value = null
  }
}

onMounted(async () => {
  loading.value = true
  await contentStore.fetchCategories()
  await contentStore.fetchProjects()
  newCategory.value.order = contentStore.categories.length + 1
  loading.value = false
})
</script>
