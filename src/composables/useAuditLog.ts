import { db } from '@/firebase/config'
import { collection, addDoc } from 'firebase/firestore'
import { useAuthStore } from '@/stores/auth'

export async function logActivity(
  action: 'create' | 'update' | 'delete' | 'publish' | 'archive' | 'login',
  entityType: 'blog' | 'project' | 'category' | 'career' | 'enquiry' | 'auth',
  entityId: string,
  entityTitle: string,
  details?: string
) {
  const authStore = useAuthStore()
  try {
    await addDoc(collection(db, 'audit_logs'), {
      action,
      entityType,
      entityId,
      entityTitle,
      userEmail: authStore.user?.email || 'System/Anonymous',
      createdAt: new Date(),
      details: details || ''
    })
  } catch (err) {
    console.error('Failed to write audit log:', err)
  }
}
