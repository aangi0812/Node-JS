# Smart HRMS

A starter HRMS project with separate frontend and backend folders.

## Features
- JWT authentication
- Role-based access control (admin / manager / employee)
- Apply leave and approve/reject leave
- Attendance check-in / check-out
- Dashboard summary with Chart.js
- Notification system
- Multi-page React frontend with routing
- Admin calendar view for leave management

## Structure
- `backend/` - Node.js + Express + MongoDB API (MVC style)
- `frontend/` - React + Vite app with routing

## Backend setup
1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create `.env` from `.env.example` and configure `MONGO_URI` and `JWT_SECRET`.
3. Start the backend:
   ```bash
   npm run dev
   ```
4. Create users using the `POST /api/auth/register` endpoint.

## Frontend setup
1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Start the frontend:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

## API endpoints
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/notifications`
- `POST /api/leaves`
- `GET /api/leaves`
- `PATCH /api/leaves/:id/status`
- `POST /api/attendance/check-in`
- `POST /api/attendance/check-out`
- `GET /api/dashboard`

## Pages
- **Login**: Authenticate users
- **Dashboard**: Overview with stats and chart
- **Apply Leave** (Employee): Submit leave requests
- **Employee List** (Admin): View all employees
- **Leave Management** (Admin): Calendar view of leaves, approve/reject
- **Notifications**: View user notifications

## Notes
- Admin/manager roles can access employee list and leave management
- Calendar shows approved leaves with dots, click date to see details
- Use an admin account to approve/reject leave requests