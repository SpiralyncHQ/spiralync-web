import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { auth, db } from '@/firebase/config'
import { onAuthStateChanged, signOut, type User } from 'firebase/auth'
import { doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const loading = ref(true)
  const isAuthenticated = ref(false)
  const role = ref<'super_admin' | 'admin'>('admin')

  const isSuperAdmin = computed(() => {
    return role.value === 'super_admin'
  })

  // Initialize and track auth state
  onAuthStateChanged(auth, async (currentUser) => {
    user.value = currentUser
    isAuthenticated.value = !!currentUser
    
    if (currentUser) {
      try {
        const usersSnap = await getDocs(collection(db, 'users'))
        if (usersSnap.empty) {
          // No user document exists yet in firestore. Seeding first super_admin
          await setDoc(doc(db, 'users', currentUser.uid), {
            email: currentUser.email,
            role: 'super_admin',
            createdAt: new Date()
          })
          role.value = 'super_admin'
        } else {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid))
          if (userDoc.exists()) {
            role.value = userDoc.data()?.role || 'admin'
          } else {
            // Register standard admin account dynamically
            await setDoc(doc(db, 'users', currentUser.uid), {
              email: currentUser.email,
              role: 'admin',
              createdAt: new Date()
            })
            role.value = 'admin'
          }
        }
      } catch (err) {
        console.error('Failed to fetch user role from Firestore:', err)
        role.value = 'admin'
      }
    } else {
      role.value = 'admin'
    }
    
    loading.value = false
  })

  async function logout() {
    loading.value = true
    try {
      await signOut(auth)
      user.value = null
      isAuthenticated.value = false
      role.value = 'admin'
    } finally {
      loading.value = false
    }
  }

  return {
    user,
    loading,
    isAuthenticated,
    role,
    isSuperAdmin,
    logout
  }
})
