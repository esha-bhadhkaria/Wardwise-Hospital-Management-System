# WardWise – Frontend

The frontend application for **WardWise**, a full-stack hospital ward management platform. Built with **Next.js 16, TypeScript, and Tailwind CSS**, it provides an intuitive interface for managing hospital operations, coordinating staff workflows, and monitoring ward activities.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Application Modules](#application-modules)
- [Role-Based Access Control](#role-based-access-control)
- [API Integration](#api-integration)
- [Real-Time Features](#real-time-features)
- [Component Architecture](#component-architecture)
- [Theme and UI](#theme-and-ui)
- [Troubleshooting](#troubleshooting)
- [Resources](#resources)

---

## Overview

WardWise provides a centralized interface for hospital staff to manage essential ward operations through a modular, role-aware web application.

Built using the **Next.js App Router**, the frontend offers:

- **Authentication:** JWT-based login with session handling and persistence across page refreshes.
- **Role-Based Navigation:** Dynamically rendered navigation based on the logged-in user's role.
- **Hospital Workflow Management:** Dedicated modules for patients, tasks, service requests, laboratory orders, inventory, maintenance, rooms, and staff.
- **Real-Time Updates:** Live notifications and online staff presence through Socket.IO.
- **Responsive Interface:** Layouts designed for desktop and mobile screens.
- **Theme Customization:** Persistent dark and light mode support.

## Tech Stack

| Category | Technology |
|---|---|
| Framework | Next.js 16.2 (App Router) |
| Language | TypeScript 5.7 |
| Styling | Tailwind CSS v4 |
| UI Components | shadcn/ui |
| State Management & Data Fetching | TanStack React Query v5 |
| Form Handling | React Hook Form v7 |
| Form Validation | Zod v4 |
| HTTP Client | Axios v1 |
| Real-Time Communication | Socket.IO Client v4 |
| Theme Management | next-themes |
| Icons | Lucide React |
| Date Utilities | date-fns v4 |
| Analytics | Vercel Analytics |

---

## Project Structure

The frontend follows a modular structure, separating application routes, reusable components, data-fetching hooks, and API services.

```text
Frontend/
├── app/
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── dashboard/
│   │   ├── patients/
│   │   ├── tasks/
│   │   ├── patient-requests/
│   │   ├── lab-requests/
│   │   ├── inventory/
│   │   ├── maintenance/
│   │   ├── rooms/
│   │   ├── users/
│   │   ├── audit-logs/
│   │   └── settings/
│   ├── login/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
│
├── components/
│   ├── ui/
│   ├── dashboard/
│   ├── patients/
│   ├── tasks/
│   ├── patient-requests/
│   ├── lab-requests/
│   ├── inventory/
│   ├── maintenance/
│   ├── rooms/
│   ├── users/
│   └── audit-logs/
│
├── hooks/
│   ├── useAuth.ts
│   ├── usePatient.ts
│   ├── useTasks.ts
│   ├── useTaskMutations.ts
│   ├── usePatientRequest.ts
│   ├── useLabRequest.ts
│   ├── useInventory.ts
│   ├── useMaintenance.ts
│   ├── useRoom.ts
│   ├── useUser.ts
│   ├── useAuditLog.ts
│   └── useDebounce.ts
│
├── services/
│   ├── auth.service.ts
│   ├── patient.service.ts
│   ├── task.service.ts
│   ├── patientRequest.service.ts
│   ├── labRequest.service.ts
│   ├── inventory.service.ts
│   ├── maintenance.service.ts
│   ├── room.service.ts
│   ├── user.service.ts
│   └── auditLog.service.ts
│
└── lib/
    └── axios.ts
```

### Directory Responsibilities

| Directory | Responsibility |
|---|---|
| `app/` | Application routes, layouts, and pages using the Next.js App Router |
| `components/` | Reusable UI components organized by module |
| `hooks/` | Custom React hooks for authentication, queries, and mutations |
| `services/` | API service functions for communicating with the backend |
| `lib/` | Shared utilities and configured libraries, including the Axios instance |

---

## Getting Started

### Prerequisites

Make sure the following are installed and configured:

- **Node.js 18 or later**
- **pnpm** (recommended) or npm
- WardWise backend running at `http://localhost:5000`
- MongoDB running locally or remotely through the backend configuration

### Installation

**1. Navigate to the frontend directory**

```bash
cd Frontend
```

**2. Install dependencies**

Using pnpm:

```bash
pnpm install
```

Alternatively, using npm:

```bash
npm install
```

**3. Configure environment variables**

```bash
cp .env.example .env.local
```

Update the backend API URL in `.env.local`.

**4. Start the development server**

```bash
pnpm dev
```

Or, if using npm:

```bash
npm run dev
```

The frontend application will be available at:

```text
http://localhost:3000
```

---

## Environment Variables

Create a `.env.local` file in the `Frontend/` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the WardWise backend API |

The frontend uses this URL to communicate with the backend services.

---

## Application Modules

WardWise provides dedicated interfaces for the different workflows involved in hospital ward management.

### 1. Authentication

- Email and password-based login.
- Form validation using React Hook Form and Zod.
- JWT storage in `sessionStorage`.
- Automatic token attachment to API requests through Axios interceptors.
- Automatic redirection to `/login` on `401 Unauthorized` responses.
- User session restoration on page refresh through `authService.getUser()`.

### 2. Dashboard

- Summary statistics cards.
- Quick-action shortcuts to application modules.
- Role-aware content display.

### 3. Patient Management

| Feature | Description |
|---|---|
| Patient List | Paginated and filterable patient table |
| Patient Details | Slide-out panel displaying patient information |
| Admission | Create patient records with room assignment, diagnosis, and vitals |
| Edit | Update patient information |
| Discharge | Mark patients as discharged |

### 4. Task Management

| Feature | Description |
|---|---|
| Task List | Filterable table with priority and status indicators |
| Task Details | Detailed view of task information |
| Create | Assign tasks to staff and specify priority, ward, and deadline |
| Edit | Update task details |
| Delete | Remove tasks with confirmation |
| Filters | Filter by status, priority, and free-text search |

**Task status flow:**

`pending` → `in-progress` → `completed` / `cancelled`

### 5. Patient Service Requests

| Feature | Description |
|---|---|
| Request List | Paginated table of patient service requests |
| Request Details | Detailed view of individual requests |
| Create | Submit new patient service requests |
| Assign | Assign requests to staff members |
| Filters | Filter by request type, status, priority, room, and ward |

**Request types:** Nurse assistance, emergency, cleaning, food/water, wheelchair, medicine, and other.

### 6. Laboratory Requests

| Feature | Description |
|---|---|
| Request List | Filterable table of laboratory orders |
| Request Details | View test information and results |
| Create | Order tests with patient, room, and priority information |
| Update | Update request status and add test results |
| Filters | Filter by test type, status, and priority |

**Supported test types:** Blood test, urine test, X-ray, CT scan, MRI, ECG, COVID test, and other.

### 7. Inventory Management

| Feature | Description |
|---|---|
| Inventory List | Stock table displaying quantity, status, and expiry information |
| Item Details | Detailed item information, including assignment history |
| Create | Add new inventory items |
| Edit | Update inventory details |
| Assign | Assign inventory to a patient or room |
| Return | Record returned inventory |
| Mark Damaged | Record damaged or expired units |
| Filters | Filter by category and status |

**Inventory categories:** Medicine, equipment, consumable, oxygen, lab supply, furniture, food, and maintenance.

### 8. Maintenance Management

| Feature | Description |
|---|---|
| Ticket List | Filterable table of maintenance tickets |
| Ticket Details | View maintenance issue information |
| Create | Report a new maintenance issue |
| Edit | Update ticket information |
| Assign | Assign tickets to maintenance staff |
| Update Status | Track ticket progress |
| Resolve | Mark maintenance issues as resolved |

**Maintenance status flow:**

`open` → `assigned` → `in_progress` → `resolved` → `closed`

### 9. Room Management

| Feature | Description |
|---|---|
| Room List | Filterable table of hospital rooms |
| Room Details | View room information, current patient, and associated devices |
| Create | Add new rooms |
| Edit | Update room details |
| Filters | Filter by ward, floor, room type, and occupancy status |

**Room types:** ICU, General, Private, Semi-Private, and Emergency.

### 10. Staff Management

| Feature | Description |
|---|---|
| Staff List | View staff members with their roles and statuses |
| Staff Details | View individual staff information |
| Create | Add new staff members |
| Edit | Update staff details |
| Change Password | Update user passwords |
| Filters | Filter by role, status, and ward |

### 11. Audit Logs

| Feature | Description |
|---|---|
| Log List | Paginated table of recorded activities |
| Timeline | Visual timeline of system activity |
| Log Details | View detailed audit log entries |
| Filters | Filter by action type, date range, and user |

---

## Role-Based Access Control

WardWise dynamically renders navigation items according to the logged-in user's role.

The platform supports nine roles:

- `admin`
- `supervisor`
- `doctor`
- `nurse`
- `lab_technician`
- `electrician`
- `cleaner`
- `cook`
- `patient_room`

Each role is presented with the modules relevant to its responsibilities. The frontend handles role-aware navigation, while the backend enforces authorization for protected API operations.

---

## API Integration

The frontend communicates with the WardWise backend through RESTful APIs using Axios.

### Axios Configuration

The shared Axios instance is configured in `lib/axios.ts`.

Key responsibilities include:

- **Base URL:** Reads the backend URL from `NEXT_PUBLIC_API_URL`.
- **Request Timeout:** 10 seconds.
- **Request Interceptor:** Retrieves the JWT from `sessionStorage` and attaches it to outgoing requests through the `Authorization: Bearer <token>` header.
- **Response Interceptor:** Handles `401 Unauthorized` responses by clearing session storage and redirecting the user to `/login`.

### Data Fetching Architecture

The frontend follows a layered approach to API communication:

```text
Service Layer (services/*.ts)
        |
        | API calls and typed responses
        v
Custom Hooks (hooks/use*.ts)
        |
        | TanStack Query queries and mutations
        v
Pages and Components
        |
        | Consume hook data and render the UI
        v
User Interface
```

- **Services:** Handle direct API communication and typed responses.
- **Custom Hooks:** Wrap service functions using TanStack React Query for data fetching and mutations.
- **Pages and Components:** Consume hook data and render the application interface.

This separation keeps API communication, data-fetching logic, and UI components organized independently.

---

## Real-Time Features

WardWise integrates with the backend **Socket.IO** server to support live updates.

The frontend uses Socket.IO for:

- **Online Staff Presence:** View which staff members are currently connected.
- **Targeted Notifications:** Receive notifications intended for specific users, roles, or rooms.
- **Live Updates:** Receive relevant events when application data changes.

Socket connections authenticate using the same JWT token used for API requests.

Connected users join relevant Socket.IO rooms:

- `staff:<staffId>`
- `role:<roleName>`
- `room:<roomNumber>`

---

## Component Architecture

The application follows a modular and reusable component pattern.

Most workflow modules use a consistent structure:

```text
<Module>Page
    |
    ├── <Module>Filters
    |       Search and filter controls
    |
    ├── <Module>Table
    |       Paginated data table and actions
    |
    ├── <Module>DetailsSheet
    |       Slide-out detail view
    |
    ├── Create<Module>Dialog
    |       Form for creating records
    |
    └── Edit<Module>Dialog
            Form for updating records
```

### UI and Form Handling

- **Forms:** React Hook Form and Zod are used for form handling and validation.
- **Tables:** Support loading skeletons, empty states, pagination, and action menus.
- **Details Sheets:** Display record information in slide-out panels without leaving the current page.
- **Dialogs:** Provide modal interfaces for creating, editing, and updating records.
- **Reusable Components:** Shared UI elements are organized under `components/ui/`.

---

## Theme and UI

WardWise supports both light and dark themes, with theme preferences persisted using `next-themes`.

| Design Token | Light Mode | Dark Mode |
|---|---|---|
| Primary | `#0F766E` (Teal) | Dark teal variant |
| Secondary | `#0891B2` (Cyan) | Dark cyan variant |
| Background | `#F8FAFC` (Slate-50) | Dark slate |

Theme preferences can be changed through the application navbar and persist across sessions using `localStorage`.

---

## Troubleshooting

| Problem | Suggested Solution |
|---|---|
| API requests failing or CORS errors | Ensure the backend is running on port `5000` and verify `NEXT_PUBLIC_API_URL` in `.env.local`. |
| Login not working | Check the backend connection and authentication response. Clear `sessionStorage` in browser DevTools if necessary. |
| Application stuck loading after login | Perform a hard refresh (`Ctrl + Shift + R`) and check the browser console for errors. |
| Theme preference not persisting | Check whether browser settings are blocking `localStorage`. |
| Real-time updates not working | Verify that the Socket.IO server is running and the JWT is valid. |

---

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [TanStack React Query](https://tanstack.com/query/latest)
- [shadcn/ui](https://ui.shadcn.com)
- [Tailwind CSS](https://tailwindcss.com)
- [React Hook Form](https://react-hook-form.com/)
- [Zod](https://zod.dev)
- [Socket.IO Client](https://socket.io/docs/v4/client-api/)

---
 
**Last Updated:** July 2026