# Changelog

All notable changes to the **Spiralync Web App** project will be documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased] - 2026-08-21

### Changed
- **Projects Section:** Muted active grids and category buttons, replacing them with a premium glassmorphic "Coming Soon" card layout. Cleaned up unused variables and imports.
- **Blog Page:** Muted active lists and posts, replacing the main content area with an elegant "Insights & Articles Coming Soon" banner box.
- **Careers Page:** Muted job lists and accordions while preserving culture values and speculative application forms, adding a themed "No Open Roles Right Now" Coming Soon notice.
- **Testimonials Section:** Replaced default mock testimonials with a styled "Client Reviews Coming Soon" notice whenever the Firestore database is empty.
- **Theme Settings:** Refactored theme initialization logic to bypass macOS system preferences and only load dark mode when manually selected by the user.

## [Unreleased] - 2026-07-25

### Added
- **Web3Forms Integration:** Created a new reusable custom composable `useWeb3Forms.ts` to manage form submission via Web3Forms API. Refactored the composable to support dynamic key resolution via function arguments.
- **Web3Forms Contact Form:** Integrated Web3Forms on the contact page (`ContactSection.vue`) as the main email delivery client, replacing EmailJS for this form while maintaining Firestore logging of enquiries for the Admin dashboard.
- **Web3Forms Quote Form:** Integrated Web3Forms on the quote request form (`QuoteSection.vue`) with a formatted custom message combining and separating Project Type, Budget Range, Ideal Timeline, Company, and Brief Description, replacing EmailJS for this form while preserving Firestore database logging. Updated the success message text color to black.
- **Web3Forms Environment Variables:** Added `VITE_WEB3FORMS_ACCESS_KEY` and `VITE_WEB3FORMS_QUOTE_ACCESS_KEY` to the environment configuration templates.


### Added (Previous)
- **Global Toast Alerts:** Implemented `useToast.ts` and `AppToasts.vue` global messaging overlays for success, warning, and info notifications.
- **Theme Toggles:** Created a light/dark mode theme engine (`useTheme.ts`) and styling overrides (`main.css`) with smooth color animations, complete with headers toggle buttons on public and admin layouts.
- **Tiptap Rich-Text Editor:** Developed `AppRichTextEditor.vue` to support custom formatted content blocks.
- **Audit Logs Panel:** Built `AdminAuditLogs.vue` showing a trail of all admin actions (creation, editing, deletion, archiving, and login activity).
- **Admins Management:** Created `AdminUsers.vue` to add new admin users via sandboxed app registration, customize system roles, and revoke dashboard access.
- **Seeding Script:** Designed `seed.ts` to automatically populate Firestore with default collections if empty.
- **Super Admin Auto-Bootstrapping:** Configured automatic `'super_admin'` role assignment for the very first sign-in if the database registry is blank.
- **Custom Confirm Dialogs:** Replaced browser-native `confirm()` popups in User Management with custom styled confirmation modals.

### Changed
- **Dashboard Shortcuts:** Refactored stats cards in `AdminDashboard.vue` to render dynamic live counts and act as clickable shortcuts to matching CMS sections.
- **Layout Wrapper:** Created `AdminLayout.vue` to handle real-time inquiry counts, layout sidebars, and route-change cleanups.
- **CMS Views:** Completed development of list grids, collapsible categories, and drag-and-drop ordering in `AdminBlog.vue`, `AdminProjects.vue`, `AdminCategories.vue`, `AdminCareers.vue`, and `AdminEnquiries.vue`.
- **Ignore Rules:** Ignored credential variables (`.env.local`) and credentials log (`.env.changelog.md`) inside git setup.

---

## [0.1.0] - 2026-07-04

### Added
- **Core Setup:** Initialized the application with **Vue 3 (Composition API)**, **TypeScript**, **Vite**, and **Tailwind CSS v4**.
- **Routing & State:** Setup **Vue Router 4** (with authentication guards for admin paths) and **Pinia** stores for authentication, blogs, careers, and project content.
- **Firebase Integration Core:**
  - Setup initialization and export of Firestore, Auth, and Storage in [`src/firebase/config.ts`](file:///Users/georgeikwegbu/Developer/Github/web/spiralync-web/src/firebase/config.ts).
  - Configured Firestore document retrieval for blogs, project listings, and job details in [`src/stores/content.ts`](file:///Users/georgeikwegbu/Developer/Github/web/spiralync-web/src/stores/content.ts).
  - Integrated Cloud Storage file uploads and Firestore metadata records for careers in [`ApplicationModal.vue`](file:///Users/georgeikwegbu/Developer/Github/web/spiralync-web/src/components/careers/ApplicationModal.vue).
  - Implemented Firestore-backed forms for the contact section and the request-a-quote section.
  - Implemented administrative dashboard authentication via Firebase Auth in [`AdminLogin.vue`](file:///Users/georgeikwegbu/Developer/Github/web/spiralync-web/src/views/admin/AdminLogin.vue).
- **Client Notifications:** Configured EmailJS templates for contact inquiries, quote requests, and job application notifications.
- **CMS dashboard:** Built layout sidebar and initial router views for blog manager, project manager, categories manager, and settings.
- **Netlify Deploy Support:** Added [`public/_redirects`](file:///Users/georgeikwegbu/Developer/Github/web/spiralync-web/public/_redirects) for SPA routing fallback.
- **Documentation:** Created detailed project documentation in [`README.md`](file:///Users/georgeikwegbu/Developer/Github/web/spiralync-web/README.md).
