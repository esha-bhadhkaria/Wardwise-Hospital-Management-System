# WardWise – Backend

The backend service for **WardWise**, a full-stack hospital ward management platform. It provides RESTful APIs for hospital workflows, manages authentication and role-based authorization, stores application data, and enables real-time communication between staff members.

Built using **Node.js, Express 5, MongoDB, Mongoose, and Socket.IO**.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Authentication](#authentication)
- [API Reference](#api-reference)
  - [Users and Authentication](#1-users-and-authentication)
  - [Patients](#2-patients)
  - [Tasks](#3-tasks)
  - [Patient Requests](#4-patient-requests)
  - [Lab Requests](#5-lab-requests)
  - [Inventory](#6-inventory)
  - [Maintenance Tickets](#7-maintenance-tickets)
  - [Rooms](#8-rooms)
  - [Audit Logs](#9-audit-logs)
  - [Notifications](#10-notifications)
- [Data Models](#data-models)
- [Role-Based Authorization](#role-based-authorization)
- [Real-Time Communication](#real-time-communication)
- [Security Notes](#security-notes)
- [General Notes](#general-notes)

---

## Overview

The WardWise backend is built around a centralized Express server that supports the platform's hospital management workflows.

Its primary responsibilities include:

- **RESTful APIs:** Provides endpoints for managing patients, tasks, service requests, laboratory orders, inventory, maintenance tickets, rooms, staff, audit logs, and notifications.
- **Authentication:** Implements JWT-based authentication for user sessions.
- **Role-Based Authorization:** Uses middleware to restrict access to routes according to staff roles.
- **Database Management:** Stores and retrieves application data using MongoDB and Mongoose.
- **Real-Time Communication:** Uses Socket.IO to broadcast updates and maintain online staff presence.
- **Notifications:** Stores notifications in the database and delivers targeted updates to relevant users through Socket.IO.

## Tech Stack

| Category | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Backend Framework | Express 5 |
| Database | MongoDB |
| ODM | Mongoose 9 |
| Authentication | JSON Web Tokens (`jsonwebtoken`) |
| Password Hashing | `bcryptjs` |
| Real-Time Communication | Socket.IO v4 |
| Environment Configuration | `dotenv` |
| Development Server | `nodemon` |

## Project Structure

```text
Backend/
├── server.js
├── config/
│   └── db.js
├── middleware/
│   └── authMiddleware.js
├── models/
│   ├── User.js
│   ├── Patient.js
│   ├── Task.js
│   ├── PatientRequest.js
│   ├── LabRequest.js
│   ├── Inventory.js
│   ├── MaintenanceTicket.js
│   ├── Room.js
│   ├── AuditLog.js
│   └── Notification.js
├── controllers/
│   ├── userController.js
│   ├── patientController.js
│   ├── taskController.js
│   ├── patientRequestController.js
│   ├── labRequestController.js
│   ├── inventoryController.js
│   ├── maintenanceTicketController.js
│   ├── roomController.js
│   ├── auditLogController.js
│   └── notificationController.js
├── routes/
│   ├── userRoutes.js
│   ├── patientRoutes.js
│   ├── taskRoutes.js
│   ├── patientRequestRoutes.js
│   ├── labRequestRoutes.js
│   ├── inventoryRoutes.js
│   ├── maintenanceTicketRoutes.js
│   ├── roomRoutes.js
│   ├── auditLogRoutes.js
│   └── notificationRoutes.js
└── utils/
    └── socket.js
```

### Architecture

The backend follows a modular structure that separates different responsibilities:

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints and connect them to middleware and controllers |
| Middleware | Handle authentication and role-based authorization |
| Controllers | Implement request handling and application logic |
| Models | Define MongoDB document structures using Mongoose |
| Config | Manage database connectivity |
| Utilities | Handle shared functionality, including Socket.IO communication |

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- **Node.js 18 or later**
- **npm**
- **MongoDB**, running locally or through MongoDB Atlas

### Installation

**1. Navigate to the backend directory**

```bash
cd Backend
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure environment variables**

Create a `.env` file in the `Backend/` directory. Refer to the [Environment Variables](#environment-variables) section.

**4. Start the development server**

```bash
npm run dev
```

The backend server runs at:

```text
http://localhost:5000
```

## Environment Variables

Create a `.env` file inside the `Backend/` directory:

```env
MONGO_URI=mongodb://127.0.0.1:27017/wardwise_db
PORT=5000
```

| Variable | Description | Default |
|---|---|---|
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/wardwise_db` |
| `PORT` | Port on which the server runs | `5000` |

---

## Authentication

WardWise uses **JSON Web Tokens (JWT)** to authenticate users and protect API endpoints.

### Login

Users authenticate through the login endpoint:

```http
POST /api/users/login
```

**Request body:**

```json
{
  "email": "admin@hospital.com",
  "password": "yourpassword"
}
```

**Example response:**

```json
{
  "success": true,
  "token": "<jwt_token>",
  "user": {
    "staffId": "STF001",
    "name": "Admin User",
    "email": "admin@hospital.com",
    "role": {
      "name": "admin",
      "permissions": []
    },
    "assignedWard": "ICU",
    "status": "active"
  }
}
```

### Using the JWT

Protected API requests require the token in the `Authorization` header:

```http
Authorization: Bearer <jwt_token>
```

The token payload contains user-related information, including `staffId`, `role`, and `assignedRoom`, which is used by the authorization middleware.

---

## API Reference

All API endpoints are prefixed with `/api`.

Protected endpoints require a valid JWT in the `Authorization` header.

The backend supports the following roles:

`admin`, `supervisor`, `doctor`, `nurse`, `lab_technician`, `electrician`, `cleaner`, `cook`, `patient_room`

The role information below reflects the documented route permissions.

### 1. Users and Authentication

**Base route:** `/api/users`

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| POST | `/login` | — | Authenticate a user and return a JWT |
| POST | `/` | — | Create a new user |
| GET | `/` | All | Retrieve all users |
| GET | `/:staffId` | — | Retrieve a user by staff ID |
| PUT | `/:staffId` | — | Update user details |
| DELETE | `/:staffId` | Admin | Delete a user |
| PUT | `/:staffId/change-password` | All | Change a user's password |
| GET | `/online` | All | Retrieve currently online users |

### 2. Patients

**Base route:** `/api/patients`

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| POST | `/` | Admin, Supervisor | Admit a new patient |
| GET | `/` | All | Retrieve patients with filters |
| GET | `/lookup/:patientId` | All | Look up a patient by patient ID |
| GET | `/:id` | All | Retrieve a specific patient |
| PUT | `/:id` | Admin, Supervisor, Doctor, Nurse | Update patient information |
| PUT | `/:id/discharge` | Admin, Supervisor, Doctor | Discharge a patient |
| DELETE | `/:id` | Admin | Delete a patient record |

### 3. Tasks

**Base route:** `/api/tasks`

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| POST | `/` | All | Create a task |
| GET | `/` | All | Retrieve tasks with filters and pagination |
| GET | `/:id` | All | Retrieve a specific task |
| PUT | `/:id` | All | Update a task |
| DELETE | `/:id` | All | Delete a task |

**Query parameters for `GET /`:**

| Parameter | Description |
|---|---|
| `page` | Page number (default: 1) |
| `limit` | Number of records per page (default: 10) |
| `status` | Filter by task status |
| `priority` | Filter by task priority |
| `search` | Search by task title |
| `staffId` | Filter by assigned staff ID |

**Task statuses:** `pending`, `in-progress`, `completed`, `cancelled`

**Priority levels:** `normal`, `medium`, `emergency`

### 4. Patient Requests

**Base route:** `/api/patient-requests`

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| POST | `/` | All | Create a patient service request |
| GET | `/` | All | Retrieve patient requests with filters |
| GET | `/:id` | All | Retrieve a specific request |
| PUT | `/:id` | Admin, Supervisor, Doctor, Nurse | Update a request |
| PUT | `/:id/assign` | Admin, Supervisor, Nurse | Assign a request to staff |
| PUT | `/:id/complete` | Admin, Supervisor, Nurse | Mark a request as completed |
| DELETE | `/:id` | Admin | Delete a request |

**Request types:**

`nurse_assistance`, `emergency`, `cleaning`, `food_water`, `wheelchair`, `medicine`, `other`

**Request status flow:**

`pending` → `assigned` → `in-progress` → `completed` / `cancelled`

### 5. Lab Requests

**Base route:** `/api/lab-requests`

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| POST | `/` | Admin, Supervisor, Doctor | Create a laboratory test order |
| GET | `/` | All | Retrieve lab requests with filters |
| GET | `/:id` | All | Retrieve a specific lab request |
| PUT | `/:id` | Admin, Supervisor, Doctor, Lab Technician | Update a request or add test results |
| DELETE | `/:id` | Admin | Delete a lab request |

**Test types:**

`blood_test`, `urine_test`, `xray`, `ct_scan`, `mri`, `ecg`, `covid_test`, `other`

**Lab request status flow:**

`pending` → `sample_collected` → `in-progress` → `completed` / `cancelled`

### 6. Inventory

**Base route:** `/api/inventory`

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| POST | `/` | Admin, Supervisor | Add a new inventory item |
| GET | `/` | All | Retrieve inventory items with filters |
| GET | `/:id` | All | Retrieve a specific item |
| PUT | `/:id` | Admin, Supervisor, Doctor, Nurse, Lab Technician | Update an inventory item |
| DELETE | `/:id` | Admin, Supervisor | Delete an inventory item |
| PUT | `/:id/assign` | Admin, Supervisor, Doctor, Nurse | Assign inventory to a patient or room |
| PUT | `/:id/return` | Admin, Supervisor, Doctor, Nurse | Record an inventory return |
| PUT | `/:id/damage` | Admin, Supervisor, Doctor, Nurse | Mark inventory units as damaged |

**Inventory categories:**

`medicine`, `equipment`, `consumable`, `oxygen`, `lab_supply`, `furniture`, `food`, `maintenance`

**Inventory status values:**

`available`, `assigned`, `out_of_stock`, `damaged`

### 7. Maintenance Tickets

**Base route:** `/api/maintenance-tickets`

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| POST | `/` | Admin, Supervisor, Doctor, Nurse, Patient Room | Report a maintenance issue |
| GET | `/` | All | Retrieve maintenance tickets with filters |
| GET | `/:id` | All | Retrieve a specific ticket |
| PUT | `/:id` | Admin, Supervisor | Update ticket details |
| PUT | `/:id/assign` | Admin, Supervisor | Assign a ticket to staff |
| PUT | `/:id/resolve` | Admin, Supervisor, Electrician, Cleaner | Mark a ticket as resolved |
| PUT | `/:id/status` | Admin, Supervisor, Nurse, Doctor, Cleaner, Cook, Lab Technician, Electrician | Update ticket status |
| DELETE | `/:id` | Admin | Delete a maintenance ticket |

**Priority levels:**

`low`, `medium`, `high`, `critical`

**Maintenance status flow:**

`open` → `assigned` → `in_progress` → `resolved` → `closed`

### 8. Rooms

**Base route:** `/api/rooms`

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| POST | `/` | Admin, Supervisor | Create a new room |
| GET | `/` | All | Retrieve rooms with filters |
| GET | `/:id` | All | Retrieve a specific room |
| PUT | `/:id` | Admin, Supervisor | Update room details |
| DELETE | `/:id` | Admin | Delete a room |

**Room types:**

`ICU`, `General`, `Private`, `Semi-Private`, `Emergency`

**Occupancy statuses:**

`available`, `occupied`, `maintenance`

### 9. Audit Logs

**Base route:** `/api/audit-logs`

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| GET | `/` | Admin, Supervisor | Retrieve audit logs with filters and pagination |
| GET | `/:id` | Admin, Supervisor | Retrieve a specific audit log entry |

Audit logs are generated by controllers when significant operations take place, including record creation, updates, deletions, and status changes.

### 10. Notifications

**Base route:** `/api/notifications`

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| GET | `/` | All | Retrieve notifications for the current user |
| PUT | `/:id/read` | All | Mark a notification as read |

---

## Data Models

The backend uses Mongoose models to define the structure of application documents stored in MongoDB.

| Model | Key Fields |
|---|---|
| **User** | `staffId`, `name`, `email`, `password`, `role`, `assignedWard`, `assignedRoom`, `status` |
| **Patient** | `patientId`, `name`, `age`, `gender`, `diagnosis`, `roomNumber`, `ward`, `vitals`, `doctor`, `status` |
| **Task** | `taskTitle`, `description`, `assignedTo`, `assignedBy`, `priority`, `status`, `ward`, `roomNumber`, `deadline` |
| **PatientRequest** | `patientName`, `roomNumber`, `ward`, `requestType`, `requestedBy`, `priority`, `status`, `assignedTo` |
| **LabRequest** | `patientId`, `patientName`, `requestedBy`, `testType`, `priority`, `status`, `assignedLabTechnician`, `reportResult` |
| **Inventory** | `itemName`, `category`, `quantity`, `assignedQuantity`, `damagedQuantity`, `expiredQuantity`, `minimumStock`, `status`, `assignmentHistory` |
| **MaintenanceTicket** | `ticketId`, `roomNumber`, `issueType`, `priority`, `status`, `reportedBy`, `assignedTo`, `timestamps` |
| **Room** | `roomNumber`, `ward`, `floor`, `roomType`, `bedCount`, `occupancyStatus`, `currentPatient`, `devices` |
| **AuditLog** | `action`, `performedBy`, `targetResource`, `targetId`, `details`, `timestamp` |
| **Notification** | `title`, `description`, `type`, `userId`, `role`, `room`, `readBy`, `createdAt` |

---

## Role-Based Authorization

WardWise uses middleware defined in `middleware/authMiddleware.js` to handle authentication and authorization.

### `protect`

- Extracts the JWT from the `Authorization: Bearer <token>` header.
- Verifies the token.
- Attaches the decoded user information to `req.user`.
- Returns `401 Unauthorized` if the token is missing or invalid.

### `authorizeRoles(...roles)`

- Checks whether the authenticated user's role is included in the permitted roles.
- Allows access when the user's role is authorized.
- Returns `403 Access Denied` when the user's role is not permitted.

**Example usage:**

```javascript
router.put(
  '/:id/discharge',
  protect,
  authorizeRoles('admin', 'supervisor', 'doctor'),
  dischargePatient
);
```

---

## Real-Time Communication

WardWise uses **Socket.IO** to support real-time communication between connected users.

The Socket.IO server is initialized in `utils/socket.js` and attached to the HTTP server.

### Socket Authentication

Socket connections are authenticated using the user's JWT.

The token is read from the handshake:

```javascript
socket.handshake.auth.token
```

The implementation also supports:

```javascript
socket.handshake.headers.token
```

Invalid tokens are rejected during connection authentication.

### Socket Rooms

Connected users are automatically assigned to relevant Socket.IO rooms.

| Room | Purpose |
|---|---|
| `staff:<staffId>` | Individual staff member |
| `role:<roleName>` | Users belonging to a particular role |
| `dashboard:<roleName>` | Role-specific dashboard updates |
| `room:<roomNumber>` | Users assigned to a particular room |

### Key Utility Functions

| Function | Description |
|---|---|
| `emitToAffected({ roles, staffIds, rooms, event, data })` | Sends events to selected staff members, roles, or rooms |
| `emitNotification({ userId, role, room, title, description, type })` | Saves a notification to the database and pushes it through Socket.IO |
| `getOnlineUsers()` | Returns a unique list of currently connected `{staffId, role}` pairs |
| `broadcastOnlineUsers()` | Broadcasts the `onlineUsersUpdated` event to connected clients |

### Events

| Event | Trigger |
|---|---|
| `onlineUsersUpdated` | A user connects or disconnects |
| `notificationCreated` | A new notification is created and pushed |
| Module-specific events | Emitted by controllers during relevant create, update, or status-change operations |

---

## Security Notes

The current implementation includes the following security mechanisms and configuration considerations:

- **Password Hashing:** User passwords are hashed using `bcryptjs` with 10 salt rounds before storage.
- **JWT Authentication:** JSON Web Tokens are used to authenticate API requests and Socket.IO connections.
- **Role-Based Authorization:** Middleware restricts access to routes based on user roles.
- **CORS Configuration:** The Express server currently allows requests from `http://localhost:3000`.
- **Socket.IO CORS:** The Socket.IO server currently uses `origin: "*"`.

**Before production use:**

- Replace the currently hardcoded JWT secret (`wardwise_secret`) with a strong secret stored in an environment variable.
- Update the Express CORS configuration to allow the deployed frontend origin.
- Restrict Socket.IO CORS to the intended frontend origin.

These are deployment configuration considerations; the documentation does not imply that these changes have already been made.

---

## General Notes

- API responses follow a common structure:

```json
{
  "success": true,
  "data": {},
  "message": "..."
}
```

- Timestamps use ISO 8601 format, with Mongoose timestamps enabled on schemas.
- Pagination defaults to `page=1` and `limit=10`.
- MongoDB indexes are defined on frequently queried fields.
- The backend runs on port `5000` by default.

---

**Last Updated:** July 2026