# WardWise – Hospital Ward Management System

A full-stack hospital ward management platform designed to streamline day-to-day hospital operations through a centralized, role-based system.

**Created by Esha Bhadhkaria and Harshit Karir**

---

## Live Deployment

Explore the deployed application: [https://cosylab.iiitd.edu.in/wardwise/](https://cosylab.iiitd.edu.in/wardwise/)


## Screenshots

### Dashboard
![WardWise Dashboard](screenshots/dashboard.png)

### Patient Management
![Patient Management](screenshots/patients.png)

### Task Management
![Task Management](screenshots/tasks.png)

### Inventory Management
![Inventory Management](screenshots/inventory.png)

### Real-time Notifications
![Notifications](screenshots/notifications.png)


## Overview

WardWise brings essential hospital workflows together in one platform, enabling hospital staff to manage patients, coordinate tasks, handle service requests, track inventory, and monitor ward operations efficiently.

The system provides role-specific access for different hospital staff members, ensuring that users can access the information and functionality relevant to their responsibilities. Real-time communication and notifications help keep staff informed about important updates across the hospital.

## Key Features

- **Patient Management:** Manage patient admissions, records, room assignments, vitals, and discharges.
- **Task Management:** Create, assign, prioritize, and track tasks across hospital staff.
- **Patient Service Requests:** Handle requests for nursing assistance, emergencies, cleaning, food, and other services.
- **Lab Request Management:** Create and track laboratory test orders and results.
- **Inventory Management:** Monitor hospital supplies, track stock levels, and manage item assignments, returns, and damaged inventory.
- **Maintenance Management:** Report, assign, and track maintenance issues across hospital rooms.
- **Room Management:** Manage hospital rooms, occupancy, and associated patient information.
- **Staff Management:** Manage staff accounts, roles, and access.
- **Audit Logs:** Maintain a record of important system activities.
- **Real-time Notifications:** Deliver targeted notifications and live updates using Socket.IO.

## Role-Based Access Control

WardWise supports nine user roles, each with access tailored to its responsibilities:

`Admin` · `Supervisor` · `Doctor` · `Nurse` · `Lab Technician` · `Electrician` · `Cleaner` · `Cook` · `Patient Room`

Role-based navigation and backend authorization help ensure that access to hospital workflows is controlled according to user roles.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16, React, TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui |
| Data Fetching & State | TanStack React Query |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Real-time Communication | Socket.IO |

## System Architecture

WardWise follows a client-server architecture:

- **Frontend:** A Next.js application providing the user interface, dashboards, role-based navigation, and workflow management.
- **Backend:** A RESTful Express API handling authentication, authorization, business logic, and data operations.
- **Database:** MongoDB stores application data using Mongoose models.
- **Real-time Layer:** Socket.IO enables live notifications, online staff presence, and targeted updates.

## Project Structure

```text
WardWise/
├── Frontend/       # Next.js frontend application
├── Backend/        # Express REST API and Socket.IO server
└── Database/       # Database-related files
```

## Getting Started

To run WardWise locally, you will need Node.js, a MongoDB instance, and the frontend and backend dependencies installed.

**1. Clone the repository**

```bash
git clone <repository-url>
cd WardWise
```

**2. Set up the backend**

Follow the installation and environment configuration instructions in [`Backend/README.md`](Backend/README.md).

**3. Set up the frontend**

Follow the installation and environment configuration instructions in [`Frontend/README.md`](Frontend/README.md).

**4. Run the applications**

Start the backend and frontend development servers in separate terminals, following their respective setup instructions.

## Documentation

For detailed implementation and setup information:

- [Backend Documentation](Backend/README.md) – API endpoints, authentication, authorization, data models, and real-time functionality.
- [Frontend Documentation](Frontend/README.md) – Application structure, modules, components, API integration, and frontend setup.

---

**Built with:** Next.js · TypeScript · Node.js · Express · MongoDB · Socket.IO