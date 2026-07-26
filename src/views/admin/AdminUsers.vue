<template>
  <AdminLayout title="Admins Management">
    <template #header-actions>
      <AppButton variant="primary" @click="openAddModal">
        Add Admin +
      </AppButton>
    </template>

    <div class="space-y-6 font-body text-sm text-charcoal">
      
      <!-- Admins Grid List -->
      <AppCard class="p-0 border border-border overflow-hidden">
        <div v-if="loading" class="p-12 flex justify-center items-center">
          <AppSpinner size="lg" />
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-mist/35 border-b border-border text-navy text-xs font-semibold uppercase tracking-wider select-none">
                <th class="px-6 py-4">Admin Email</th>
                <th class="px-6 py-4 w-44">System Role</th>
                <th class="px-6 py-4 w-48">Status</th>
                <th class="px-6 py-4 text-right w-44">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="adm in adminUsers"
                :key="adm.uid"
                class="hover:bg-mist/10"
              >
                <!-- Email -->
                <td class="px-6 py-4 font-semibold text-navy">
                  {{ adm.email }}
                  <span
                    v-if="adm.email === authStore.user?.email"
                    class="ml-2 text-[10px] bg-electric-blue/20 text-navy font-bold px-1.5 py-0.5 rounded-sm"
                  >
                    You
                  </span>
                </td>

                <!-- Role -->
                <td class="px-6 py-4">
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                    :class="[
                      adm.role === 'super_admin'
                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    ]"
                  >
                    {{ adm.role === 'super_admin' ? 'Super Admin' : 'Admin' }}
                  </span>
                </td>

                <!-- Access status -->
                <td class="px-6 py-4">
                  <span class="flex items-center gap-1.5 text-xs text-charcoal/80">
                    <span class="w-2 h-2 rounded-full bg-green-500"></span>
                    Access Granted
                  </span>
                </td>

                <!-- Actions -->
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <button
                      v-if="adm.email !== authStore.user?.email"
                      type="button"
                      class="text-xs font-bold text-electric-blue hover:underline cursor-pointer"
                      @click="toggleRole(adm)"
                    >
                      Make {{ adm.role === 'super_admin' ? 'Admin' : 'Super Admin' }}
                    </button>
                    <button
                      v-if="adm.email !== authStore.user?.email"
                      type="button"
                      class="p-1.5 text-charcoal hover:text-red-500 hover:bg-red-50 rounded cursor-pointer transition-colors"
                      title="Revoke admin access rights"
                      @click="revokeAccess(adm)"
                    >
                      <TrashIcon class="w-4.5 h-4.5" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </AppCard>

      <!-- Alert note about permissions -->
      <div class="bg-blue-50 p-4 border border-blue-200 rounded-xl text-blue-800 text-xs flex gap-3">
        <InfoIcon class="w-5 h-5 flex-shrink-0 text-blue-600" />
        <div class="space-y-1 leading-relaxed">
          <p class="font-bold uppercase tracking-wider text-[10px] text-blue-900">Security Access Controls</p>
          <p>Super Admins can grant system dashboard access to alternative administrators. Revoking access removes the user's registry document from Firestore, immediately blocking their capability to modify content across categories, projects, listings, or enquiries.</p>
        </div>
      </div>

    </div>

    <!-- ADD ADMIN MODAL -->
    <AppModal
      v-model="addModalOpen"
      title="Create New Admin Account"
      size="sm"
    >
      <form class="space-y-4 font-body" @submit.prevent="submitAddAdmin">
        <div>
          <label class="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-2">
            Administrator Email
          </label>
          <input
            v-model="newEmail"
            type="email"
            placeholder="colleague@spiralync.com"
            class="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:border-electric-blue bg-mist/20"
            required
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-2">
            Default Password
          </label>
          <input
            v-model="newPassword"
            type="password"
            placeholder="••••••••"
            class="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:border-electric-blue bg-mist/20"
            required
            minlength="8"
          />
          <p class="text-[10px] text-mid mt-1">Minimum length: 8 characters</p>
        </div>

        <div>
          <label class="block text-xs font-semibold text-charcoal uppercase tracking-wider mb-2">
            System Role
          </label>
          <select
            v-model="newRole"
            class="w-full px-3 py-2 text-xs border border-border rounded-lg focus:outline-none focus:border-electric-blue bg-mist/20 cursor-pointer"
          >
            <option value="admin">Admin (Content Manager)</option>
            <option value="super_admin">Super Admin (Full Audit & User Rights)</option>
          </select>
        </div>

        <div v-if="errorMsg" class="p-3 bg-red-50 text-red-600 rounded-lg text-xs font-semibold">
          {{ errorMsg }}
        </div>
      </form>

      <template #footer>
        <AppButton variant="ghost" size="sm" @click="addModalOpen = false">
          Cancel
        </AppButton>
        <AppButton
          variant="primary"
          size="sm"
          :loading="saving"
          @click="submitAddAdmin"
        >
          Create Admin
        </AppButton>
      </template>
    </AppModal>

    <!-- CONFIRMATION DIALOG MODAL -->
    <AppModal
      v-model="confirmModalOpen"
      :title="confirmModalTitle"
      size="sm"
    >
      <div class="space-y-4 font-body">
        <p class="text-sm text-charcoal">
          {{ confirmModalMessage }}
        </p>
      </div>
      <template #footer>
        <AppButton variant="ghost" size="sm" @click="confirmModalOpen = false">
          Cancel
        </AppButton>
        <AppButton
          variant="primary"
          size="sm"
          :class="[isDangerAction ? 'bg-red-500 hover:bg-red-600 border-0 text-white' : 'bg-electric-blue hover:bg-navy text-navy hover:text-white border-0']"
          :loading="confirming"
          @click="executeConfirmedAction"
        >
          Confirm
        </AppButton>
      </template>
    </AppModal>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  Trash as TrashIcon,
  Info as InfoIcon
} from 'lucide-vue-next'
import { db } from '@/firebase/config'
import { collection, doc, getDocs, setDoc, updateDoc, deleteDoc } from 'firebase/firestore'
import { initializeApp, deleteApp } from 'firebase/app'
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import { logActivity } from '@/composables/useAuditLog'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import AppCard from '@/components/common/AppCard.vue'
import AppButton from '@/components/common/AppButton.vue'
import AppSpinner from '@/components/common/AppSpinner.vue'
import AppModal from '@/components/common/AppModal.vue'

const authStore = useAuthStore()
const { toast } = useToast()

const adminUsers = ref<any[]>([])
const loading = ref(true)

// Add modal form states
const addModalOpen = ref(false)
const newEmail = ref('')
const newPassword = ref('')
const newRole = ref<'admin' | 'super_admin'>('admin')
const errorMsg = ref('')
const saving = ref(false)

// Confirmation Modal state
const confirmModalOpen = ref(false)
const confirmModalTitle = ref('')
const confirmModalMessage = ref('')
const isDangerAction = ref(false)
const confirming = ref(false)
let pendingAction: (() => Promise<void>) | null = null

function showConfirmModal(title: string, message: string, action: () => Promise<void>, danger = false) {
  confirmModalTitle.value = title
  confirmModalMessage.value = message
  pendingAction = action
  isDangerAction.value = danger
  confirmModalOpen.value = true
}

async function executeConfirmedAction() {
  if (!pendingAction) return
  confirming.value = true
  try {
    await pendingAction()
    confirmModalOpen.value = false
  } catch (err) {
    console.error('Confirmation action error:', err)
  } finally {
    confirming.value = false
    pendingAction = null
  }
}

async function fetchAdmins() {
  loading.value = true
  try {
    const snap = await getDocs(collection(db, 'users'))
    adminUsers.value = snap.docs.map(d => ({
      uid: d.id,
      ...d.data()
    }))
  } catch (err) {
    console.error('Failed to load admins list:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchAdmins()
})

function openAddModal() {
  newEmail.value = ''
  newPassword.value = ''
  newRole.value = 'admin'
  errorMsg.value = ''
  addModalOpen.value = true
}

async function submitAddAdmin() {
  if (!newEmail.value.includes('@') || newPassword.value.length < 8) {
    errorMsg.value = 'Please input valid email and a password of minimum 8 characters.'
    return
  }

  saving.value = true
  errorMsg.value = ''

  try {
    // Config parameters for dynamic secondary registration
    const firebaseConfig = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
      measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
    }

    const secName = `sec_${Date.now()}`
    const tempApp = initializeApp(firebaseConfig, secName)
    const tempAuth = getAuth(tempApp)

    const credential = await createUserWithEmailAndPassword(tempAuth, newEmail.value, newPassword.value)
    const newUid = credential.user.uid

    // Write metadata record to Firestore
    await setDoc(doc(db, 'users', newUid), {
      email: newEmail.value,
      role: newRole.value,
      createdAt: new Date()
    })

    // Signout and delete temporary app instance
    await signOut(tempAuth)
    await deleteApp(tempApp)

    // Log action to audit logs
    await logActivity(
      'create',
      'auth',
      newUid,
      newEmail.value,
      `Super admin created new portal admin account with role: ${newRole.value}`
    )

    toast.success(`Admin user ${newEmail.value} created successfully.`)
    addModalOpen.value = false
    fetchAdmins()
  } catch (err: any) {
    console.error('Error creating admin user:', err)
    errorMsg.value = err.message || 'Failed to register authentication account'
  } finally {
    saving.value = false
  }
}

function toggleRole(adm: any) {
  const nextRole = adm.role === 'super_admin' ? 'admin' : 'super_admin'
  const title = 'Change Administrator Role'
  const message = `Are you sure you want to change the system role for ${adm.email} to ${nextRole === 'super_admin' ? 'Super Admin' : 'Admin'}?`
  
  showConfirmModal(title, message, async () => {
    try {
      await updateDoc(doc(db, 'users', adm.uid), { role: nextRole })
      await logActivity(
        'update',
        'auth',
        adm.uid,
        adm.email,
        `Super admin updated access role to: ${nextRole}`
      )
      toast.success(`Role for ${adm.email} updated successfully.`)
      fetchAdmins()
    } catch (err) {
      console.error('Error toggling admin role:', err)
      toast.error('Failed to change user role.')
    }
  })
}

function revokeAccess(adm: any) {
  const title = 'Revoke Admin Access'
  const message = `Are you sure you want to permanently revoke admin access for ${adm.email}? This will immediately block their dashboard credentials.`
  
  showConfirmModal(title, message, async () => {
    try {
      await deleteDoc(doc(db, 'users', adm.uid))
      await logActivity(
        'delete',
        'auth',
        adm.uid,
        adm.email,
        `Super admin revoked login dashboard access rights`
      )
      toast.success(`Access rights for ${adm.email} revoked.`)
      fetchAdmins()
    } catch (err) {
      console.error('Error revoking admin access:', err)
      toast.error('Failed to delete registry record.')
    }
  }, true)
}
</script>

