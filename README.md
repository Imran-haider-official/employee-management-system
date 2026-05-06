# Employee Management System

A Next.js + TypeScript admin portal for employee management with MongoDB integration.

## Features

- Admin login with JWT authentication
- Role management for admin and manager roles
- Employee CRUD with departments and salary records
- Dashboard with stats cards, filters, and pagination support
- App Router API routes and MongoDB models

## Getting Started

1. Copy environment variables:

```bash
cp .env.local.example .env.local
```

2. Update `.env.local` with your MongoDB connection string and JWT secret.

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

- `app/` - Next.js pages and server components
- `app/api/` - App Router API routes
- `app/context/` - Authentication context
- `lib/` - MongoDB connection and auth helpers
- `models/` - Mongoose models for users, employees, departments, and salaries

## Notes

- `./app/login/page.tsx` is the admin login page.
- `./app/dashboard/page.tsx` is the dashboard overview page.
- API routes require `MONGODB_URI` and `JWT_SECRET` to work properly.

## Tasks

Use the VS Code task `Start Employee Management Dev Server` to run the app from the workspace root.

