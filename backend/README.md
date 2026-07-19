# Sahulat 911 Backend

This is the Node.js/Express backend for the Sahulat 911 application.

## Prerequisites

- Node.js (v14 or later)
- MongoDB (running on localhost:27017 or set MONGODB_URI)

## Installation

1. Navigate to the backend directory:
   ```bash
   cd frontend/backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

## Configuration

The backend uses a `.env` file for configuration. A default one is provided, but you can override values:

- `PORT`: Server port (default: 5000)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT signing

## Running the Backend

To start the server:

```bash
npm start
```

For development (with nodemon):

```bash
npm run dev
```

## Seeding the Database

To populate the database with dummy data (Users, Incidents, Units, etc.):

```bash
npm run seed
```

This will clear existing data and insert fresh test data.
Default Admin Credentials:
- ID: `ADMIN001`
- Password: `password`

## API Endpoints

The backend exposes APIs at `/api/...` for Authentication, Personnel, Incidents, Units, Operations, Requests, and Communications.
