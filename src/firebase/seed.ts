import { db } from './config'
import { collection, getDocs, doc, setDoc, addDoc } from 'firebase/firestore'

export async function seedDatabaseIfEmpty() {
  try {
    // 1. Check & Seed Categories
    const catSnap = await getDocs(collection(db, 'categories'))
    if (catSnap.empty) {
      await setDoc(doc(db, 'categories', 'mobile'), {
        name: 'Mobile Apps',
        slug: 'mobile',
        icon: '📱',
        order: 1
      })
      await setDoc(doc(db, 'categories', 'web'), {
        name: 'Web Platforms',
        slug: 'web',
        icon: '💻',
        order: 2
      })
      await setDoc(doc(db, 'categories', 'consultancy'), {
        name: 'Consultancy',
        slug: 'consultancy',
        icon: '🧠',
        order: 3
      })
    }

    // 2. Check & Seed Projects (Portfolio)
    const projSnap = await getDocs(collection(db, 'projects'))
    if (projSnap.empty) {
      await setDoc(doc(db, 'projects', 'reisty_pos'), {
        title: 'Reisty POS Platform',
        category: 'mobile',
        shortDescription: 'High-speed restaurant point-of-sale system with offline-first synchronization.',
        fullDescription: '<p>Reisty POS is a premium, offline-first point-of-sale application designed for restaurant environments. It features automated receipt printer routing, zero-latency order entry, and real-time inventory management. Built using Flutter, SQLite, and custom local synchronization loops to ensure reliability during internet dropouts.</p>',
        imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&h=400&q=80',
        websiteUrl: 'https://spiralync.com',
        appStoreUrl: null,
        playStoreUrl: null,
        order: 1,
        createdAt: new Date()
      })
      await setDoc(doc(db, 'projects', 'fintech_audit'), {
        title: 'Fintech Architecture Audit',
        category: 'consultancy',
        shortDescription: 'Full scale performance audit and cloud migration roadmap for a leading UK fintech startup.',
        fullDescription: '<p>Spiralync undertook a thorough architectural review of the client\'s legacy backend services. We identified high-risk database contention bottlenecks, optimized query indexes, and designed an incremental cloud migration strategy utilizing containerized services to ensure seamless scalability and compliance.</p>',
        imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&h=400&q=80',
        websiteUrl: 'https://spiralync.com',
        appStoreUrl: null,
        playStoreUrl: null,
        order: 2,
        createdAt: new Date()
      })
      await setDoc(doc(db, 'projects', 'london_logistics'), {
        title: 'London Logistics Hub',
        category: 'web',
        shortDescription: 'Custom logistics dashboard and pathfinding system optimized for freight operators.',
        fullDescription: '<p>A premium web platform featuring interactive pathfinding maps, real-time load planning algorithms, and freight carrier SMS/email notifications. Built for high-frequency updates and absolute reliability using Vue 3, TypeScript, and serverless background execution workers.</p>',
        imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&h=400&q=80',
        websiteUrl: 'https://spiralync.com',
        appStoreUrl: null,
        playStoreUrl: null,
        order: 3,
        createdAt: new Date()
      })
    }

    // 3. Check & Seed Testimonials (Reviews)
    const reviewsSnap = await getDocs(collection(db, 'testimonials'))
    if (reviewsSnap.empty) {
      await setDoc(doc(db, 'testimonials', 'rev_1'), {
        clientName: 'Sarah Jenkins',
        clientTitle: 'CTO',
        clientCompany: 'Reisty Systems',
        review: 'Spiralync did not just write code; they understood our business challenges from day one. Their work on our offline-first Flutter POS app has been game-changing. We saw a 30% reduction in sync latency and zero data dropouts.',
        rating: 5,
        clientPhotoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80',
        order: 1
      })
      await setDoc(doc(db, 'testimonials', 'rev_2'), {
        clientName: 'James Carter',
        clientTitle: 'Founder',
        clientCompany: 'London Freight Co',
        review: 'Excellent engineering and highly professional consultancy. They delivered our logistics dashboard ahead of schedule and with outstanding attention to performance. Our freight dispatch operators love the new route planning interface.',
        rating: 5,
        clientPhotoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80',
        order: 2
      })
      await setDoc(doc(db, 'testimonials', 'rev_3'), {
        clientName: 'Elena Rostova',
        clientTitle: 'Head of Innovation',
        clientCompany: 'AeroTech UK',
        review: 'The senior-level attention we received was unmatched. Spiralync helped us validate our ideas in their Innovation Lab in record time. They are responsive, technically excellent, and know how to communicate.',
        rating: 5,
        clientPhotoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&h=120&q=80',
        order: 3
      })
    }

    // 4. Check & Seed Blog Posts
    const postsSnap = await getDocs(collection(db, 'posts'))
    if (postsSnap.empty) {
      await addDoc(collection(db, 'posts'), {
        title: 'Welcome to Spiralync',
        slug: 'welcome-to-spiralync',
        excerpt: 'We are thrilled to launch our new administrative and content management portal.',
        content: '<h1>Hello World!</h1><p>This is the first seed post on the new Spiralync blog.</p>',
        category: 'general',
        featuredImageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085',
        author: 'admin@spiralync.com',
        readTimeMinutes: 2,
        published: true,
        metaTitle: 'Welcome to Spiralync Blog',
        metaDescription: 'Read our launch announcement and learn more about our development roadmap.',
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }

    // 5. Check & Seed Careers
    const careersSnap = await getDocs(collection(db, 'careers'))
    if (careersSnap.empty) {
      await setDoc(doc(db, 'careers', 'snr-flutter-dev'), {
        title: 'Senior Flutter Developer',
        department: 'Engineering',
        location: 'London / Hybrid',
        type: 'Full-time',
        salaryRange: '£65k - £80k',
        deadline: null,
        description: '<p>We are seeking a senior mobile engineer to lead Flutter architecture across startup and enterprise client projects. You will collaborate with design leads to ship offline-first apps that are exceptionally fast and beautifully animated.</p>',
        responsibilities: [
          'Lead design and build of secure cross-platform Flutter applications',
          'Write robust, high-coverage widget and integration tests',
          'Mentor junior and mid-level developers within client teams',
          'Architect local synchronization systems using SQLite / Isar'
        ],
        requirements: [
          '4+ years of professional mobile experience (2+ years with Flutter)',
          'Expertise in state management libraries (e.g., Riverpod, Bloc)',
          'Familiarity with native platform integrations (Kotlin, Swift)',
          'Strong communication skills and startup mindset'
        ],
        active: true,
        createdAt: new Date()
      })
      await setDoc(doc(db, 'careers', 'tech-consultant'), {
        title: 'Technology Consultant & Architect',
        department: 'Consulting',
        location: 'London / Hybrid',
        type: 'Contract',
        salaryRange: '£550 - £700 / day',
        deadline: null,
        description: '<p>Join our consultancy team helping enterprise customers define cloud migration strategies, audit legacy system architectures, and lead modern software engineering processes.</p>',
        responsibilities: [
          'Conduct technical architecture audits for scaling scaleups and startups',
          'Formulate cloud migration roadmaps (AWS/GCP serverless environments)',
          'Facilitate product discovery workshops with senior executives',
          'Assess technology risk, security, and developer pipeline velocity'
        ],
        requirements: [
          '6+ years of consulting or enterprise architecture experience',
          'Hands-on knowledge of cloud networks, data scaling, and containerisation',
          'Strong analytical skills and writing clear technical advisory blueprints',
          'Ability to influence technical and non-technical business leaders'
        ],
        active: true,
        createdAt: new Date()
      })
    }

    // 6. Check & Seed Settings
    const settingsSnap = await getDocs(collection(db, 'settings'))
    if (settingsSnap.empty) {
      await setDoc(doc(db, 'settings', 'general'), {
        contactEmail: 'info@spiralync.com',
        contactPhone: '+44 20 7946 0958',
        officeAddress: '71-75 Shelton Street, Covent Garden, London, WC2H 9JQ',
        updatedAt: new Date()
      })
    }
  } catch (err) {
    console.warn('Seeding database skipped or failed (uninitialized permissions/Firestore disabled):', err)
  }
}
