# HRMS Project

This repository contains a full MERN HRMS application with a backend API and a React frontend.

## Structure

- backend/ - Express API using MongoDB Atlas and native MongoDB client
- frontend/ - Vite React application for HRMS UI

## Setup

1. Install dependencies:
   ```bash
   npm install --workspaces
   ```

2. Start both applications:
   ```bash
   npm run dev
   ```

3. Open the frontend at `http://localhost:5173`.

## MongoDB Atlas

The backend uses the MongoDB Atlas connection in `.env`.

## Backend API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/users/profile`
- `POST /api/leaves`
- `GET /api/leaves`

## Notes

- Update `.env` values for your MongoDB Atlas cluster, JWT secret, and frontend URL as needed.
