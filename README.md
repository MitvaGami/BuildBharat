# Build Bharat – Builder & Contractor Portal

Build Bharat is an Angular-based web application designed to connect builders, contractors and administrators through a centralized construction project management and bidding platform.

The platform allows builders to publish construction projects, contractors to explore projects and submit quotations, and administrators to review bids and assign contractors.

## Features

### 1. Builder Portal
- Builder dashboard with project overview and progress tracking.
- Create, view, edit and delete construction projects.
- Manage project details, including location, area, number of flats and quotation.
- 3D building modeling and visualization.
- Upload building elevation images for modeling.
- Track project progress and assigned contractors.

### 2. Contractor Portal
- Contractor dashboard.
- Browse available construction projects.
- View project specifications and builder quotations.
- Submit bids with proposed amounts and completion timelines.
- Edit previously submitted bids while they are pending.
- Track bid status.
- View assigned projects.

### 3. Admin Portal
- Admin dashboard with project and bidding statistics.
- View all registered projects.
- Review contractor bids.
- Compare bids based on quotation, timeline and contractor ratings.
- Sort bids for easier comparison.
- Assign contractors to projects.

### 4. Public Pages
- Home
- About Us
- Services
- Contact Us
- Login
- Registration

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | Angular |
| Language | TypeScript |
| Styling | HTML, CSS |
| 3D Visualization | Three.js |
| Routing | Angular Router |
| Forms | Angular Forms |
| State Management | Angular Signals |
| Data Storage | Browser Local Storage (Demo) |

## Getting Started

### Prerequisites
- Node.js
- npm
- Angular CLI (if using Angular CLI commands directly)

### Installation

Clone the repository:

```bash
git clone <repository-url>
cd BuildBharat
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm start
```

Open the application at:

```text
http://localhost:4200
```

## Project Structure

```text
src/
└── app/
    ├── components/
    │   ├── navbar/
    │   ├── footer/
    │   ├── sub-nav/
    │   └── status-badge/
    │
    ├── pages/
    │   ├── home/
    │   ├── about-us/
    │   ├── services/
    │   ├── contact-us/
    │   ├── login/
    │   ├── register/
    │   │
    │   ├── builder/
    │   │   ├── builder-shell/
    │   │   ├── builder-dashboard/
    │   │   ├── project-list/
    │   │   ├── project-form/
    │   │   └── project-modeling/
    │   │
    │   ├── contractor/
    │   │   ├── contractor-shell/
    │   │   ├── contractor-dashboard/
    │   │   ├── available-projects/
    │   │   ├── place-bid/
    │   │   ├── my-bids/
    │   │   └── assigned-projects/
    │   │
    │   └── admin/
    │       ├── admin-shell/
    │       ├── admin-dashboard/
    │       └── bids-ranking/
    │
    ├── services/
    │   ├── auth.service.ts
    │   ├── project.service.ts
    │   └── bid.service.ts
    │
    ├── guards/
    ├── models/
    ├── pipes/
    ├── app.routes.ts
    └── app.component.ts
```

## Application Workflow

1. **Builder:** Creates and publishes a construction project.
2. **Contractor:** Explores available projects and submits a bid.
3. **Admin:** Reviews and compares submitted bids.
4. **Admin:** Assigns a contractor to the project.
5. **Builder and Contractor:** Track project progress.

## Demo Authentication and Data

The current application uses demo authentication and browser-based storage.

Demo accounts:

| Role | Email |
|---|---|
| Builder | builder@demo.com |
| Contractor | ravi@contractor.com |
| Contractor | meera@contractor.com |
| Admin | admin@demo.com |

Any password works in the current demo login flow. The role selector is temporary.

**Important:** Authentication and authorization are not production-ready. Data is stored in the browser and is not backed by a production database. A backend identity service, secure authorization and persistent database integration are required before real-world deployment.

## Future Enhancements
- Backend API and database integration.
- Secure authentication and role-based authorization.
- Real-time notifications for bids and project updates.
- Advanced 3D building visualization.
- Document management and project reports.
- Enhanced analytics and contractor evaluation.