# 🎓 Mini-SIMS Portal (Student Information Management System)

A compact, modern, and production-ready Student Information Management System built with **React**, **Redux Toolkit**, **Tailwind CSS**, and **JSON Server**. It unifies attendance auditing, fee tracking, timetable scheduling, and an automated **Smart Risk Scoring Engine** into a consolidated dashboard.

---

## 🌟 Key Features & Architecture

### 1. Core Modules
* **Dashboard:** Real-time KPI summary cards (Attendance %, Unpaid Fees, Missed Classes, Current Grade) alongside active alerts.
* **Attendance & Audit Logs:** Interactive attendance logger supporting optimistic UI updates, automated rollback on API failure, and live audit history.
* **Fees & Finance:** Invoices, payment state tracking, balance calculation, and receipt preview modal.
* **Timetable & Scheduling:** Day/week schedule grid featuring real-time class overlap and conflict indicators.

### 2. Smart Alerts & Risk Scoring
Features a **weighted rule-based algorithm** that calculates student academic risk levels based on four metrics:
* **Attendance Percentage** (40% weight)
* **Outstanding Fee Status** (Fixed threshold flag)
* **Missed Classes & Lateness Count** (Incremental penalty points)

Categorizes students into **Low Risk**, **Moderate Risk**, or **High Risk** tiers with distinct visual feedback.

### 3. Role-Based Access Control (RBAC)
* **Student View:** Read-only dashboard, fee breakdown, and class timetable.
* **Teacher / Admin View:** Grade modification, attendance status editing, and system-wide audit monitoring.

### 4. Advanced UX & Data Flow Patterns
* **Optimistic UI Updates:** UI updates instantly upon user interaction and safely rolls back state if the REST server throws an error.
* **Axios Service Layer:** Configured with exponential backoff retries and error interceptors.
* **Accessibility & Feedback:** Skeleton loaders, ARIA roles, keyboard navigation, and toast feedback notifications.

---

## 🛠️ Tech Stack

* **Frontend:** React (Vite), Redux Toolkit, Tailwind CSS, Lucide Icons
* **Data Layer:** Axios (REST API client with retry interceptors)
* **Mock Backend:** JSON Server (`db.json`)

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** (v18.x or higher)
* **npm** (v9.x or higher)

### Installation

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/your-username/mini-sims-portal.git](https://github.com/your-username/mini-sims-portal.git)
   cd mini-sims-portal