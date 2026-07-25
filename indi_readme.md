# 💻 Spiralync Web App — Repository Overview

A fast, highly interactive, and premium web application housing the public-facing marketing site and the internal administrative Content Management System (CMS) for **Spiralync**.

---

## 🛠️ Stack & Tools

*   **Frontend:** Vue 3 (Composition API) + TypeScript
*   **Styling:** Tailwind CSS v4
*   **Build Tool:** Vite
*   **State & Router:** Pinia + Vue Router 4
*   **Backend & DB:** Firebase (Auth, Firestore, Storage)
*   **Forms & Messaging:** EmailJS

---

## ⚡ Main Features

1.  **Public Marketing Site (`/`)**
    *   Dynamic hero video intro & custom animated brand splash screen.
    *   Filterable projects showcase with modals detailing web & mobile creations.
    *   Testimonials, request-a-quote forms, and careers/job applications manager.
    *   SEO-optimized pages and dynamic blog posts.
2.  **Administrative CMS (`/tty_admin`)**
    *   Secured via Firebase Authentication.
    *   Complete CRUD for blogs (Tiptap rich text editor), projects, categories, and job roles.
    *   Centralized inbox for client quotes, contact submissions, and job applicants.

---

## 🚀 Quick Start

Ensure you have [Node.js](https://nodejs.org/) installed, then run the following in your terminal:

```bash
# 1. Clone & Navigate
git clone https://github.com/SpiralyncHQ/spiralync-web.git
cd spiralync-web

# 2. Install dependencies
npm install

# 3. Environment Variables
# Copy the env template and fill in your Firebase & EmailJS configurations
cp .env.example .env.local

# 4. Start Local Dev Server
npm run dev
```

### Key Scripts

*   `npm run dev` — Starts the Vite development server (usually at `http://localhost:5173`)
*   `npm run build` — Compiles the project and generates static assets for production deployment
*   `npm run preview` — Previews the production build locally

---

## 📁 Repository Map

*   `src/components/` — Reusable components categorized by feature (Common, Home, Blog, Careers, CMS)
*   `src/views/` — Individual views for routing (Home, Blogs, Admin dashboards)
*   `src/stores/` — Pinia state management (authentication, projects, blogs)
*   `src/composables/` — Custom compositions for Firestore connectivity, EmailJS integration, and dialog control
*   `src/firebase/` — Initialization & database schema configurations

---
<p align="center">
  Proprietary — © 2026 Spiralync. All rights reserved.
</p>
