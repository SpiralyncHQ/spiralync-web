import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Enquiry } from '@/types'
import { db } from '@/firebase/config'
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore'

export const useEnquiriesStore = defineStore('enquiries', () => {
  const enquiries = ref<Enquiry[]>([])
  
  // Filter active (non-archived) enquiries client-side to ensure compatibility 
  // with documents missing the 'archived' field entirely
  const activeEnquiries = computed(() => enquiries.value.filter(e => !e.archived))
  const unreadCount = computed(() => activeEnquiries.value.filter(e => !e.read).length)

  function subscribeToEnquiries() {
    const q = query(
      collection(db, 'enquiries'),
      orderBy('createdAt', 'desc'),
      limit(150)
    )
    return onSnapshot(q, (snap) => {
      enquiries.value = snap.docs.map(d => {
        const data = d.data()
        return {
          id: d.id,
          ...data,
          archived: data.archived || false
        } as Enquiry
      })
    })
  }

  return { enquiries, activeEnquiries, unreadCount, subscribeToEnquiries }
})
