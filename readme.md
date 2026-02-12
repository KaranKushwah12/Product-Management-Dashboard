Here’s a clean, professional **README.md** you can directly use for your project.
(It’s written to match the implementation you described and is suitable for GitHub.)

---

# Product Management Dashboard

A comprehensive **Product Management Dashboard** built with **Next.js**, designed to demonstrate real-world product, user, and dashboard management workflows. This project covers authentication, analytics, product CRUD operations, user management, and persistent settings with a modern, responsive UI.

---

## 🚀 Features Overview

### 1. Authentication

- Secure login with **React Hook Form + Zod**
- Show / hide password
- “Remember Me” with persistent login
- JWT-based authentication
- Automatic token refresh using Axios interceptors
- Protected routes with auth guard

**Demo credentials:**

```
Username: emilys
Password: emilyspass
```

---

### 2. App Layout

- Collapsible sidebar (icon-only mode supported)
- Responsive layout (drawer on mobile)
- Header with:
  - Global product search
  - Breadcrumb navigation
  - User avatar dropdown
  - Dark / Light theme toggle

- Built using **shadcn/ui**

---

### 3. Dashboard

- Statistics cards:
  - Total Products
  - Total Users
  - Low Stock Products
  - Average Price
  - Average Rating
  - Categories Count

- Data visualizations using **Recharts**:
  - Products by Category (Donut Chart)
  - Price Range Distribution (Bar Chart)
  - Top 10 Rated Products (Horizontal Bar Chart)

- Recent Products table with “View All” navigation

---

### 4. Product Management (Core Module)

- Product listing with:
  - Server-side pagination
  - Debounced search (300ms)
  - Category filtering
  - Client-side sorting
  - URL-synced filters (`page`, `search`, `category`)

- Bulk select & delete
- CSV export
- Product detail modal:
  - Image gallery
  - Reviews

- Add / Edit product forms:
  - Form validation
  - Cloudinary image upload
  - Drag & drop upload
  - Upload progress indicator

---

### 5. Users Management

- Paginated users list
- Search functionality
- Read-only user detail modal

---

### 6. Settings

- Theme preference (Light / Dark / System)
- Table density (Comfortable / Compact)
- Default page size (10 / 20 / 50)
- Sidebar default state
- All preferences persisted in `localStorage`

---

## 🛠 Technologies Used

- **Next.js (App Router)**
- **React**
- **TypeScript**
- **Axios**
- **@tanstack/react-query**
- **Zustand** (state management)
- **React Hook Form**
- **Zod** (validation)
- **shadcn/ui**
- **Recharts**
- **Cloudinary** (image uploads)
- **Tailwind CSS**

---

## ▶️ How to Run the Project

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd product-management-dashboard
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Run the development server**

   ```bash
   npm run dev
   ```

4. Open your browser and visit:

   ```
   http://localhost:3000
   ```

---

## ⏱ Approximate Time Spent

- Planning & architecture: **3–4 hours**
- Authentication & API setup: **4–5 hours**
- Dashboard & charts: **4 hours**
- Product management (listing, forms, upload): **6–7 hours**
- Users, settings & polish: **3–4 hours**

**Total:** ~**20–24 hours**

---
