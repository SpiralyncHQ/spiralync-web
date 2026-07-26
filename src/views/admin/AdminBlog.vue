<template>
  <AdminLayout title="Blog Posts">
    <template #header-actions>
      <AppButton
        v-if="mode === 'list'"
        variant="electric-blue"
        size="sm"
        @click="openNewEditor"
      >
        New Post +
      </AppButton>
    </template>

    <!-- 1. LIST VIEW -->
    <div v-if="mode === 'list'" class="space-y-6">
      <!-- Filter Bar -->
      <div class="bg-white p-4 rounded-xl border border-border flex flex-col md:flex-row md:items-center justify-between gap-4 font-body">
        <div class="flex flex-1 flex-col sm:flex-row gap-3">
          <!-- Search -->
          <div class="relative flex-1 max-w-md">
            <SearchIcon class="absolute left-3 top-3 w-4 h-4 text-mid" />
            <input
              v-model="filters.search"
              type="text"
              placeholder="Search posts by title..."
              class="w-full pl-9 pr-4 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue"
              @input="resetAndFetch"
            />
          </div>
          <!-- Category -->
          <select
            v-model="filters.category"
            class="px-3 py-2 text-sm border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue"
            @change="resetAndFetch"
          >
            <option value="">All Categories</option>
            <option
              v-for="cat in contentStore.categories"
              :key="cat.id"
              :value="cat.id"
            >
              {{ cat.name }}
            </option>
          </select>
          <!-- Status -->
          <select
            v-model="filters.status"
            class="px-3 py-2 text-sm border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue"
            @change="resetAndFetch"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <!-- Bulk Actions -->
        <div v-if="selectedIds.length > 0" class="flex items-center gap-3">
          <span class="text-xs font-semibold text-charcoal/70">
            {{ selectedIds.length }} selected
          </span>
          <AppButton
            variant="ghost"
            size="sm"
            class="text-red-500 hover:bg-red-50"
            @click="confirmBulkDelete"
          >
            Bulk Delete
          </AppButton>
        </div>
      </div>

      <!-- Table Card -->
      <AppCard class="overflow-hidden p-0! border border-border">
        <div v-if="loadingPosts" class="p-12 flex justify-center items-center">
          <AppSpinner size="lg" />
        </div>
        <div v-else-if="paginatedPosts.length === 0" class="p-12 text-center text-mid font-body">
          No posts found. Click "New Post" to create one.
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left border-collapse font-body">
            <thead>
              <tr class="bg-mist/35 border-b border-border text-navy text-xs font-semibold uppercase tracking-wider">
                <th class="px-6 py-4 w-12 text-center">
                  <input
                    type="checkbox"
                    :checked="isAllSelected"
                    class="rounded border-border focus:ring-electric-blue focus:ring-offset-0 text-electric-blue"
                    @change="toggleSelectAll"
                  />
                </th>
                <th class="px-6 py-4 w-20">Thumbnail</th>
                <th class="px-6 py-4">Title</th>
                <th class="px-6 py-4">Category</th>
                <th class="px-6 py-4">Status</th>
                <th class="px-6 py-4">Read Time</th>
                <th class="px-6 py-4">Created Date</th>
                <th class="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border text-sm text-charcoal">
              <tr
                v-for="post in paginatedPosts"
                :key="post.id"
                class="hover:bg-mist/10"
              >
                <!-- Select Checkbox -->
                <td class="px-6 py-4 text-center">
                  <input
                    type="checkbox"
                    v-model="selectedIds"
                    :value="post.id"
                    class="rounded border-border focus:ring-electric-blue focus:ring-offset-0 text-electric-blue"
                  />
                </td>
                <!-- Thumbnail -->
                <td class="px-6 py-4">
                  <img
                    v-if="post.featuredImageUrl"
                    :src="post.featuredImageUrl"
                    alt=""
                    class="w-12 h-8 object-cover rounded bg-mist"
                  />
                  <div v-else class="w-12 h-8 bg-mist rounded flex items-center justify-center text-mid text-xs">
                    No image
                  </div>
                </td>
                <!-- Title -->
                <td class="px-6 py-4 font-semibold text-navy max-w-xs truncate">
                  {{ post.title }}
                </td>
                <!-- Category -->
                <td class="px-6 py-4">
                  {{ getCategoryName(post.category) }}
                </td>
                <!-- Status -->
                <td class="px-6 py-4">
                  <span
                    class="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold"
                    :class="post.published ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'"
                  >
                    {{ post.published ? 'Published' : 'Draft' }}
                  </span>
                </td>
                <!-- Read Time -->
                <td class="px-6 py-4 text-charcoal/70">
                  {{ post.readTimeMinutes }} min
                </td>
                <!-- Created Date -->
                <td class="px-6 py-4 text-charcoal/70">
                  {{ formatDate(post.createdAt) }}
                </td>
                <!-- Row Actions -->
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      class="p-1 text-charcoal hover:text-electric-blue hover:bg-mist rounded cursor-pointer transition-colors"
                      title="Edit Post"
                      @click="openEditEditor(post)"
                    >
                      <PenIcon class="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      class="p-1 text-charcoal hover:text-electric-blue hover:bg-mist rounded cursor-pointer transition-colors"
                      :title="post.published ? 'Revert to Draft' : 'Publish Post'"
                      @click="togglePublishState(post)"
                    >
                      <EyeOffIcon v-if="post.published" class="w-4 h-4" />
                      <EyeIcon v-else class="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      class="p-1 text-charcoal hover:text-red-500 hover:bg-red-50 rounded cursor-pointer transition-colors"
                      title="Delete Post"
                      @click="triggerDelete(post)"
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
      <div v-if="paginatedPosts.length > 0" class="flex items-center justify-between font-body text-sm text-charcoal/70">
        <div>
          Page-based navigation controls
        </div>
        <div class="flex items-center gap-2">
          <AppButton
            variant="secondary"
            size="sm"
            :disabled="!hasPrev"
            @click="fetchPage('prev')"
          >
            <ChevronLeftIcon class="w-4 h-4" /> Previous
          </AppButton>
          <AppButton
            variant="secondary"
            size="sm"
            :disabled="!hasNext"
            @click="fetchPage('next')"
          >
            Next <ChevronRightIcon class="w-4 h-4" />
          </AppButton>
        </div>
      </div>
    </div>

    <!-- 2. EDITOR VIEW -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 font-body">
      <!-- Left (65%): Content -->
      <div class="lg:col-span-8 space-y-6">
        <!-- Back and Auto-save status -->
        <div class="flex items-center justify-between border-b border-border pb-4">
          <button
            type="button"
            class="text-sm font-semibold text-charcoal hover:text-electric-blue flex items-center gap-1 cursor-pointer focus:outline-none"
            @click="exitEditor"
          >
            <ChevronLeftIcon class="w-4 h-4" /> Back to posts
          </button>
          
          <div class="flex items-center gap-2 text-xs font-semibold text-mid">
            <span v-if="saveStatus === 'saving'" class="flex items-center gap-1">
              <AppSpinner size="sm" class="w-3 h-3 text-mid" /> Auto-saving...
            </span>
            <span v-else-if="saveStatus === 'saved'" class="text-electric-blue">
              Draft auto-saved
            </span>
            <span v-else-if="hasUnsavedChanges" class="text-amber-600">
              Unsaved changes
            </span>
          </div>
        </div>

        <!-- Title & Slug Input -->
        <div class="space-y-2">
          <input
            v-model="form.title"
            type="text"
            placeholder="Post title..."
            class="w-full text-3xl font-display font-bold text-navy bg-transparent border-0 border-b border-transparent focus:border-border focus:ring-0 pb-2 px-0 focus:outline-none placeholder-slate"
            @input="onTitleInput"
          />
          <div class="flex items-center gap-2 text-xs text-charcoal/70">
            <span class="font-mono">Slug: /blog/{{ form.slug }}</span>
            <button
              type="button"
              class="p-1 hover:bg-mist rounded cursor-pointer"
              title="Edit slug"
              @click="editSlugInline"
            >
              <PenIcon class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <!-- Featured Image Drag-Drop -->
        <div class="space-y-2">
          <label class="block text-sm font-bold text-navy">Featured Image</label>
          <div
            class="border-2 border-dashed border-border rounded-xl p-6 bg-white hover:bg-mist/10 flex flex-col items-center justify-center cursor-pointer transition-all duration-200"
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
            
            <div v-if="uploadingImage" class="flex flex-col items-center gap-2">
              <AppSpinner size="md" />
              <p class="text-xs text-mid">Uploading to Storage...</p>
            </div>
            <div v-else-if="form.featuredImageUrl" class="relative group w-full max-h-60 overflow-hidden rounded-lg">
              <img
                :src="form.featuredImageUrl"
                alt="Featured preview"
                class="w-full h-auto object-cover max-h-60"
              />
              <div class="absolute inset-0 bg-navy/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <p class="text-white text-xs font-semibold flex items-center gap-1">
                  <UploadCloudIcon class="w-4 h-4" /> Replace Image
                </p>
              </div>
              <button
                type="button"
                class="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 shadow hover:bg-red-600 focus:outline-none cursor-pointer"
                title="Remove image"
                @click.stop="form.featuredImageUrl = ''"
              >
                <XIcon class="w-3.5 h-3.5" />
              </button>
            </div>
            <div v-else class="text-center space-y-2">
              <UploadCloudIcon class="mx-auto w-8 h-8 text-mid" />
              <p class="text-xs text-charcoal/80">
                <span class="text-electric-blue font-semibold">Click to upload</span> or drag and drop featured image
              </p>
              <p class="text-[10px] text-mid">PNG, JPG, or WEBP up to 5MB</p>
            </div>
          </div>
        </div>

        <!-- Rich Text Editor -->
        <div class="space-y-2">
          <label class="block text-sm font-bold text-navy">Post Content</label>
          <AppRichTextEditor
            v-model="form.content"
            placeholder="Start writing your post..."
            min-height="450px"
          />
        </div>
      </div>

      <!-- Right (35%): Sidebar Metadata -->
      <div class="lg:col-span-4 space-y-6">
        <div class="bg-white p-5 rounded-xl border border-border space-y-6">
          <!-- Status & Publish Actions -->
          <div class="space-y-4">
            <h4 class="text-xs font-bold text-mid uppercase tracking-wider">Status</h4>
            <div class="flex items-center gap-6">
              <label class="flex items-center gap-2 text-sm text-charcoal font-semibold cursor-pointer">
                <input
                  v-model="form.published"
                  type="radio"
                  :value="false"
                  class="text-electric-blue focus:ring-electric-blue border-border"
                />
                Draft
              </label>
              <label class="flex items-center gap-2 text-sm text-charcoal font-semibold cursor-pointer">
                <input
                  v-model="form.published"
                  type="radio"
                  :value="true"
                  class="text-electric-blue focus:ring-electric-blue border-border"
                />
                Published
              </label>
            </div>

            <div class="grid grid-cols-2 gap-3 pt-2">
              <AppButton
                variant="secondary"
                size="sm"
                :disabled="isSaving"
                @click="savePost(false)"
              >
                Save Draft
              </AppButton>
              <AppButton
                variant="electric-blue"
                size="sm"
                :loading="isSaving"
                @click="publishPost"
              >
                Publish
              </AppButton>
            </div>
          </div>

          <hr class="border-border" />

          <!-- Category Selector -->
          <div class="space-y-3">
            <h4 class="text-xs font-bold text-mid uppercase tracking-wider">Category</h4>
            <select
              v-model="form.category"
              class="w-full px-3 py-2 text-sm border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-electric-blue/30 focus:border-electric-blue"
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

            <!-- Inline category create -->
            <div class="pt-1">
              <button
                v-if="!showNewCategoryInput"
                type="button"
                class="text-xs font-semibold text-electric-blue hover:underline flex items-center gap-1 cursor-pointer focus:outline-none"
                @click="showNewCategoryInput = true"
              >
                + Create new category
              </button>
              <div v-else class="flex gap-2">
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
                  X
                </button>
              </div>
            </div>
          </div>

          <hr class="border-border" />

          <!-- SEO Section -->
          <div class="space-y-4">
            <h4 class="text-xs font-bold text-mid uppercase tracking-wider">SEO Metadata</h4>
            <div class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-charcoal/70 mb-1">Meta Title</label>
                <input
                  v-model="form.metaTitle"
                  type="text"
                  placeholder="SEO title..."
                  class="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:border-electric-blue"
                />
              </div>
              <div>
                <div class="flex justify-between text-xs text-charcoal/70 mb-1">
                  <label class="font-semibold">Meta Description</label>
                  <span>{{ metaDescCharCount }}/160</span>
                </div>
                <textarea
                  v-model="form.metaDescription"
                  rows="3"
                  placeholder="SEO description..."
                  class="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:border-electric-blue resize-none"
                  maxlength="160"
                ></textarea>
              </div>
            </div>
          </div>

          <hr class="border-border" />

          <!-- Author Details -->
          <div class="space-y-3">
            <h4 class="text-xs font-bold text-mid uppercase tracking-wider">Author</h4>
            <input
              v-model="form.author"
              type="text"
              readonly
              placeholder="Author name..."
              class="w-full px-3 py-2 text-sm border border-border rounded-lg bg-mist/55 cursor-not-allowed text-mid focus:outline-none"
            />
            <p class="text-[10px] text-mid">Defaults to logged-in user email.</p>
          </div>

          <hr class="border-border" />

          <!-- Read Time computation -->
          <div class="space-y-2">
            <h4 class="text-xs font-bold text-mid uppercase tracking-wider">Read Time</h4>
            <p class="text-sm font-semibold text-navy flex items-center gap-1.5">
              <ClockIcon class="w-4 h-4 text-electric-blue" /> Approx. {{ readTime }} min read
            </p>
            <p class="text-[10px] text-mid">Calculated automatically based on word count ({{ wordCount }} words ÷ 200).</p>
          </div>

          <hr class="border-border" />

          <!-- Date stats -->
          <div class="space-y-2 text-xs text-charcoal/70">
            <h4 class="text-xs font-bold text-mid uppercase tracking-wider">Timeline</h4>
            <div class="flex justify-between">
              <span>Created:</span>
              <span class="font-semibold text-navy">
                {{ form.createdAt ? formatDate(form.createdAt) : 'Not saved' }}
              </span>
            </div>
            <div class="flex justify-between">
              <span>Last updated:</span>
              <span class="font-semibold text-navy">
                {{ form.updatedAt ? formatDate(form.updatedAt) : 'Not saved' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirm Single Delete Modal -->
    <AppModal
      v-model="deleteModalOpen"
      :title="`Delete Blog Post`"
      size="sm"
    >
      <div class="space-y-4">
        <p class="text-sm text-charcoal">
          Delete <strong>'{{ activeDeleteTitle }}'</strong>? This operation cannot be undone.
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
          Delete post
        </AppButton>
      </template>
    </AppModal>

    <!-- Confirm Bulk Delete Modal -->
    <AppModal
      v-model="bulkDeleteModalOpen"
      title="Bulk Delete Posts"
      size="sm"
    >
      <div class="space-y-4">
        <p class="text-sm text-charcoal">
          Are you sure you want to delete the <strong>{{ selectedIds.length }}</strong> selected blog posts? This action cannot be undone.
        </p>
      </div>
      <template #footer>
        <AppButton variant="ghost" size="sm" @click="bulkDeleteModalOpen = false">
          Cancel
        </AppButton>
        <AppButton
          variant="primary"
          size="sm"
          class="bg-red-500 hover:bg-red-600 border-0"
          :loading="deleting"
          @click="confirmBulkDeleteAction"
        >
          Delete Selected
        </AppButton>
      </template>
    </AppModal>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import {
  Search as SearchIcon,
  Pen as PenIcon,
  Trash as TrashIcon,
  Eye as EyeIcon,
  EyeOff as EyeOffIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  UploadCloud as UploadCloudIcon,
  X as XIcon,
  Clock as ClockIcon
} from 'lucide-vue-next'
import { db, storage } from '@/firebase/config'
import {
  doc,
  collection,
  query,
  orderBy,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch
} from 'firebase/firestore'
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'
import { useAuthStore } from '@/stores/auth'
import { useContentStore } from '@/stores/content'
import { useToast } from '@/composables/useToast'
import { logActivity } from '@/composables/useAuditLog'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import AppButton from '@/components/common/AppButton.vue'
import AppModal from '@/components/common/AppModal.vue'
import AppCard from '@/components/common/AppCard.vue'
import AppSpinner from '@/components/common/AppSpinner.vue'
import AppRichTextEditor from '@/components/common/AppRichTextEditor.vue'
import type { BlogPost } from '@/types'

const authStore = useAuthStore()
const contentStore = useContentStore()
const { toast } = useToast()

// View state
const mode = ref<'list' | 'edit'>('list')
const selectedIds = ref<string[]>([])
const loadingPosts = ref(false)

// Table / Filter states
const paginatedPosts = ref<BlogPost[]>([])
const filters = ref({
  search: '',
  category: '',
  status: ''
})

// Pagination references
const postsPerPage = 20
const firstDoc = ref<any>(null)
const lastDoc = ref<any>(null)
const hasPrev = ref(false)
const hasNext = ref(false)

// Form states
const form = ref({
  id: '',
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  category: '',
  featuredImageUrl: '',
  author: '',
  published: false,
  metaTitle: '',
  metaDescription: '',
  createdAt: null as any,
  updatedAt: null as any
})

// Validation and dirty state
const hasUnsavedChanges = ref(false)
let watchActive = false

watch(form, () => {
  if (!watchActive) return
  hasUnsavedChanges.value = true
}, { deep: true })

// Image upload state
const imageInput = ref<HTMLInputElement | null>(null)
const uploadingImage = ref(false)

// New category state
const showNewCategoryInput = ref(false)
const newCategoryName = ref('')

// Single Delete state
const deleteModalOpen = ref(false)
const activeDeleteId = ref('')
const activeDeleteTitle = ref('')
const deleting = ref(false)

// Bulk Delete state
const bulkDeleteModalOpen = ref(false)

// Saving states
const isSaving = ref(false)
const saveStatus = ref<'saved' | 'saving' | ''>('')
let autosaveInterval: any = null

// Word count & read time computations
const wordCount = computed(() => {
  if (!form.value.content) return 0
  const cleanText = form.value.content.replace(/<[^>]*>/g, ' ')
  const words = cleanText.trim().split(/\s+/)
  return words.length && words[0] !== '' ? words.length : 0
})

const readTime = computed(() => {
  return Math.max(1, Math.ceil(wordCount.value / 200))
})

const metaDescCharCount = computed(() => {
  return form.value.metaDescription ? form.value.metaDescription.length : 0
})

// Computed checks for table bulk selection
const isAllSelected = computed(() => {
  return paginatedPosts.value.length > 0 && selectedIds.value.length === paginatedPosts.value.length
})

// Functions for fetch / pagination
async function fetchPage(direction: 'first' | 'next' | 'prev') {
  loadingPosts.value = true
  try {
    let q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'))
    
    // We fetch and check counts locally to build pagination easily
    const snap = await getDocs(q)
    let allFiltered = snap.docs.map(d => ({ id: d.id, ...d.data() } as unknown as BlogPost))
    
    // Filter client-side based on search / category / status
    if (filters.value.search) {
      const s = filters.value.search.toLowerCase()
      allFiltered = allFiltered.filter(p => p.title.toLowerCase().includes(s))
    }
    if (filters.value.category) {
      allFiltered = allFiltered.filter(p => p.category === filters.value.category)
    }
    if (filters.value.status) {
      const isPub = filters.value.status === 'published'
      allFiltered = allFiltered.filter(p => p.published === isPub)
    }

    const totalCount = allFiltered.length
    
    // Simple manual pagination based on slice
    let currentPageIndex = 0
    if (direction === 'first') {
      currentPageIndex = 0
    } else if (direction === 'next' && lastDoc.value !== null) {
      currentPageIndex = lastDoc.value + 1
    } else if (direction === 'prev' && firstDoc.value !== null) {
      currentPageIndex = Math.max(0, firstDoc.value - postsPerPage)
    }

    const pageSlice = allFiltered.slice(currentPageIndex, currentPageIndex + postsPerPage)
    paginatedPosts.value = pageSlice
    
    if (pageSlice.length > 0) {
      firstDoc.value = currentPageIndex
      lastDoc.value = currentPageIndex + pageSlice.length - 1
      hasPrev.value = currentPageIndex > 0
      hasNext.value = (currentPageIndex + pageSlice.length) < totalCount
    } else {
      firstDoc.value = null
      lastDoc.value = null
      hasPrev.value = false
      hasNext.value = false
    }
  } catch (err: any) {
    console.error('Failed to paginate posts:', err)
    toast.error('Failed to fetch posts.')
  } finally {
    loadingPosts.value = false
  }
}

function resetAndFetch() {
  selectedIds.value = []
  firstDoc.value = null
  lastDoc.value = null
  fetchPage('first')
}

// Helpers
function getCategoryName(catId: string) {
  const cat = contentStore.categories.find(c => c.id === catId)
  return cat ? cat.name : 'Uncategorized'
}

function formatDate(timestamp: any) {
  if (!timestamp) return ''
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

// Editor Navigation & Setup
function openNewEditor() {
  watchActive = false
  form.value = {
    id: '',
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category: '',
    featuredImageUrl: '',
    author: authStore.user?.email || '',
    published: false,
    metaTitle: '',
    metaDescription: '',
    createdAt: null,
    updatedAt: null
  }
  
  mode.value = 'edit'
  hasUnsavedChanges.value = false
  nextTick(() => {
    watchActive = true
    startAutosave()
  })
}

function openEditEditor(post: BlogPost) {
  watchActive = false
  form.value = {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt || '',
    content: post.content || '',
    category: post.category || '',
    featuredImageUrl: post.featuredImageUrl || '',
    author: post.author || '',
    published: post.published || false,
    metaTitle: post.metaTitle || '',
    metaDescription: post.metaDescription || '',
    createdAt: post.createdAt,
    updatedAt: post.updatedAt
  }

  mode.value = 'edit'
  hasUnsavedChanges.value = false
  nextTick(() => {
    watchActive = true
    startAutosave()
  })
}

function exitEditor() {
  if (hasUnsavedChanges.value) {
    const confirmLeave = window.confirm('You have unsaved changes. Leave anyway?')
    if (!confirmLeave) return
  }
  stopAutosave()
  mode.value = 'list'
  resetAndFetch()
}

// Unsaved changes guards
onBeforeRouteLeave((_to, _from, next) => {
  if (mode.value === 'edit' && hasUnsavedChanges.value) {
    const confirmed = window.confirm('You have unsaved changes. Leave anyway?')
    confirmed ? next() : next(false)
  } else {
    next()
  }
})

// Auto-save mechanisms
function startAutosave() {
  stopAutosave()
  autosaveInterval = setInterval(async () => {
    if (mode.value === 'edit' && hasUnsavedChanges.value && !form.value.published) {
      await savePost(true)
    }
  }, 30000)
}

function stopAutosave() {
  if (autosaveInterval) {
    clearInterval(autosaveInterval)
    autosaveInterval = null
  }
}

// Form Operations
function onTitleInput() {
  if (form.value.title && !form.value.id) {
    form.value.slug = generateSlug(form.value.title)
  }
}

function generateSlug(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // remove special characters
    .replace(/[\s_]+/g, '-')   // replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, '')   // remove leading/trailing hyphens
}

function editSlugInline() {
  const current = form.value.slug
  const updated = window.prompt('Modify slug:', current)
  if (updated !== null) {
    form.value.slug = generateSlug(updated)
  }
}

// Inline categories
async function createInlineCategory() {
  if (!newCategoryName.value.trim()) return
  try {
    const slug = generateSlug(newCategoryName.value)
    const docRef = await addDoc(collection(db, 'categories'), {
      name: newCategoryName.value.trim(),
      slug,
      icon: '📝',
      order: contentStore.categories.length + 1
    })
    await contentStore.fetchCategories()
    form.value.category = docRef.id
    newCategoryName.value = ''
    showNewCategoryInput.value = false
    toast.success('Category created.')
  } catch (err: any) {
    console.error('Failed to create category:', err)
    toast.error('Failed to create category.')
  }
}

// Image handling
function triggerImageSelect() {
  imageInput.value?.click()
}

async function uploadImageFile(file: File) {
  if (file.size > 5 * 1024 * 1024) {
    toast.error('Image is too large. Max limit is 5MB.')
    return
  }
  uploadingImage.value = true
  try {
    const timestamp = Date.now()
    const imgRef = storageRef(storage, `blog/images/${timestamp}_${file.name}`)
    await uploadBytes(imgRef, file)
    const url = await getDownloadURL(imgRef)
    form.value.featuredImageUrl = url
    toast.success('Featured image uploaded successfully.')
  } catch (err: any) {
    console.error('Image storage upload failed:', err)
    toast.error('Failed to upload image to Firebase storage.')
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

// Saving & Publishing
async function savePost(isAutosave = false) {
  if (!form.value.title.trim()) {
    if (!isAutosave) toast.error('Post title is required.')
    return
  }

  if (isAutosave) {
    saveStatus.value = 'saving'
  } else {
    isSaving.value = true
  }

  try {
    const generatedExcerpt = form.value.excerpt || form.value.content.replace(/<[^>]*>/g, ' ').substring(0, 150)
    const postData = {
      title: form.value.title.trim(),
      slug: form.value.slug || generateSlug(form.value.title),
      excerpt: generatedExcerpt,
      content: form.value.content,
      category: form.value.category,
      featuredImageUrl: form.value.featuredImageUrl,
      author: form.value.author || authStore.user?.email || 'Admin',
      readTimeMinutes: readTime.value,
      published: form.value.published,
      metaTitle: form.value.metaTitle,
      metaDescription: form.value.metaDescription,
      updatedAt: new Date()
    }

    if (form.value.id) {
      await updateDoc(doc(db, 'posts', form.value.id), postData)
      if (!isAutosave) {
        await logActivity('update', 'blog', form.value.id, form.value.title, `Updated blog post (published: ${form.value.published})`)
      }
    } else {
      const docRef = await addDoc(collection(db, 'posts'), {
        ...postData,
        createdAt: new Date()
      })
      form.value.id = docRef.id
      if (!isAutosave) {
        await logActivity('create', 'blog', docRef.id, form.value.title, `Created new blog post (published: ${form.value.published})`)
      }
    }

    hasUnsavedChanges.value = false
    saveStatus.value = 'saved'
    
    // Clear auto-saved indicator after 3 seconds
    setTimeout(() => {
      if (saveStatus.value === 'saved') saveStatus.value = ''
    }, 3000)

    if (!isAutosave) {
      toast.success(form.value.published ? 'Post published successfully!' : 'Draft saved.')
      mode.value = 'list'
      resetAndFetch()
    }
  } catch (err: any) {
    console.error('Failed to save blog post:', err)
    if (!isAutosave) {
      toast.error('Failed to save. Please try again.')
    }
  } finally {
    isSaving.value = false
  }
}

function publishPost() {
  form.value.published = true
  savePost(false)
}

// Single post delete
function triggerDelete(post: BlogPost) {
  activeDeleteId.value = post.id
  activeDeleteTitle.value = post.title
  deleteModalOpen.value = true
}

async function confirmDelete() {
  deleting.value = true
  try {
    await deleteDoc(doc(db, 'posts', activeDeleteId.value))
    await logActivity('delete', 'blog', activeDeleteId.value, activeDeleteTitle.value, 'Deleted blog post')
    toast.success('Post deleted successfully.')
    deleteModalOpen.value = false
    resetAndFetch()
  } catch (err: any) {
    console.error('Failed to delete post:', err)
    toast.error('Failed to delete post.')
  } finally {
    deleting.value = false
  }
}

// Toggle published inline
async function togglePublishState(post: BlogPost) {
  try {
    const nextState = !post.published
    await updateDoc(doc(db, 'posts', post.id), {
      published: nextState,
      updatedAt: new Date()
    })
    await logActivity(
      nextState ? 'publish' : 'archive',
      'blog',
      post.id,
      post.title,
      nextState ? 'Published blog post' : 'Reverted blog post to draft'
    )
    toast.success(nextState ? 'Post published!' : 'Post reverted to draft.')
    resetAndFetch()
  } catch (err: any) {
    console.error('Failed to toggle publish status:', err)
    toast.error('Failed to toggle status.')
  }
}

// Selection handling
function toggleSelectAll() {
  if (isAllSelected.value) {
    selectedIds.value = []
  } else {
    selectedIds.value = paginatedPosts.value.map(p => p.id)
  }
}

// Bulk delete operations
function confirmBulkDelete() {
  bulkDeleteModalOpen.value = true
}

async function confirmBulkDeleteAction() {
  deleting.value = true
  try {
    const batch = writeBatch(db)
    selectedIds.value.forEach(id => {
      batch.delete(doc(db, 'posts', id))
    })
    await batch.commit()
    await logActivity(
      'delete',
      'blog',
      selectedIds.value.join(','),
      `${selectedIds.value.length} posts`,
      `Bulk deleted ${selectedIds.value.length} blog posts`
    )
    toast.success('Selected posts deleted successfully.')
    selectedIds.value = []
    bulkDeleteModalOpen.value = false
    resetAndFetch()
  } catch (err: any) {
    console.error('Failed bulk delete:', err)
    toast.error('Failed to delete selected posts.')
  } finally {
    deleting.value = false
  }
}

// Life cycle mounts
onMounted(async () => {
  await contentStore.fetchCategories()
  resetAndFetch()
})

onUnmounted(() => {
  stopAutosave()
})
</script>

<style scoped>
/* Scoped overrides to style title input similar to header text */
input::placeholder, textarea::placeholder {
  color: #adb5bd;
}
</style>
