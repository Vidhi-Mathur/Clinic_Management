# Clinic Management System

### Project Overview
A backend REST API for managing clinic operations between patients and doctors. Patients can manage their profiles, browse doctors by specialization, request appointments, view appointment notes, and upload/download/delete medical reports. Doctors can review and accept/reject appointment requests, add appointment notes (which completes the appointment), and view or update profiles and reports for patients with accepted or completed appointments.

### Tech Stack
- **Runtime & Language:** Node.js, TypeScript (`tsx` for dev watch)
- **Framework:** Express 5
- **Database:** MySQL (`mysql2/promise`)
- **Authentication:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Validation:** `express-validator`
- **File Uploads:** `multer`
- **Email Notifications:** `nodemailer` (SMTP)
- **Environment Config:** `dotenv`

### Database Schema
SQL schema files are located in `src/databases/`.

| Table | Key Columns & Types | Keys & Constraints |
|---|---|---|
| `users` | `userId` (`INT`), `name` (`VARCHAR(100)`), `email` (`VARCHAR(255)`), `password` (`VARCHAR(255)`), `role` (`ENUM('PATIENT','DOCTOR')`), `created_at` (`TIMESTAMP`) | PK: `userId` (`AUTO_INCREMENT`); `email` `UNIQUE NOT NULL` |
| `patients` | `patientId` (`INT`), `dob` (`DATE`), `bloodGroup` (`VARCHAR(5)`), `allergies` (`TEXT`) | PK: `patientId`; FK: `patientId` → `users(userId)` (`ON DELETE CASCADE`) |
| `doctors` | `doctorId` (`INT`), `specialization` (`VARCHAR(100) NOT NULL`) | PK: `doctorId`; FK: `doctorId` → `users(userId)` (`ON DELETE CASCADE`) |
| `appointments` | `appointmentId` (`INT`), `patientId` (`INT`), `doctorId` (`INT`), `appointmentDate` (`DATETIME`), `reason` (`TEXT`), `status` (`ENUM('REQUESTED','ACCEPTED','REJECTED','COMPLETED')`), `createdAt` (`TIMESTAMP`) | PK: `appointmentId` (`AUTO_INCREMENT`); FK: `patientId` → `patients(patientId)` (`ON DELETE CASCADE`); FK: `doctorId` → `doctors(doctorId)` (`ON DELETE CASCADE`); `status` defaults to `'REQUESTED'` |
| `notes` | `noteId` (`INT`), `appointmentId` (`INT`), `doctorId` (`INT`), `content` (`TEXT`), `createdAt` (`TIMESTAMP`) | PK: `noteId` (`AUTO_INCREMENT`); `appointmentId` `UNIQUE NOT NULL`; FK: `appointmentId` → `appointments(appointmentId)`; FK: `doctorId` → `doctors(doctorId)` |
| `reports` | `reportId` (`INT`), `patientId` (`INT`), `title` (`VARCHAR(255)`), `originalName` (`VARCHAR(255)`), `fileName` (`VARCHAR(255)`), `filePath` (`VARCHAR(500)`), `mimeType` (`VARCHAR(100)`), `fileSize` (`INT`), `createdAt` (`TIMESTAMP`) | PK: `reportId` (`AUTO_INCREMENT`); FK: `patientId` → `patients(patientId)` (`ON DELETE CASCADE`) |

**Relationships:**
- `users` 1:1 `patients` and `users` 1:1 `doctors` (role-based profile tables)
- `patients` 1:N `appointments` and `doctors` 1:N `appointments`
- `appointments` 1:1 `notes` (one doctor note per appointment)
- `doctors` 1:N `notes`
- `patients` 1:N `reports`

### API Endpoints

| Method | Endpoint | Access Role | Description |
|---|---|---|---|
| `GET` | `/` | Public | Health check verifying server and database connectivity (`SELECT 1`) |
| `POST` | `/auth/signup` | Public | Register a new patient or doctor and return a JWT |
| `POST` | `/auth/login` | Public | Authenticate a user and return a JWT |
| `GET` | `/doctor` | Public | List all doctors, optionally filtered by comma-separated `specialization` query |
| `GET` | `/doctor/:patientId` | Doctor | View a patient's profile if the doctor has an accepted or completed appointment with them |
| `PATCH` | `/doctor/:patientId` | Doctor | Update a patient's profile (`dob`, `bloodGroup`, `allergies`) if authorized via appointment |
| `GET` | `/patient/me` | Patient | View the authenticated patient's own profile |
| `PATCH` | `/patient/me` | Patient | Update the authenticated patient's own profile (`dob`, `bloodGroup`, `allergies`) |
| `POST` | `/appointment` | Patient | Request a new appointment with a doctor |
| `GET` | `/appointment` | Patient, Doctor | List all appointments for the authenticated user |
| `PATCH` | `/appointment/:appointmentId` | Doctor | Accept or reject a requested appointment assigned to the doctor |
| `POST` | `/appointment/:appointmentId/notes` | Doctor | Add a note to an accepted appointment and mark it as `COMPLETED` |
| `GET` | `/appointment/:appointmentId/notes` | Patient, Doctor | Retrieve the note for an appointment belonging to the authenticated user |
| `GET` | `/report` | Patient, Doctor | List own reports (patient) or reports of authorized patients (doctor) |
| `POST` | `/report` | Patient | Upload a medical report file (`multipart/form-data`) with a `title` |
| `GET` | `/report/:reportId` | Patient, Doctor | Download a medical report file by ID |
| `DELETE` | `/report/:reportId` | Patient | Delete a medical report file from disk and its database record |

### Setup and Running Locally

**Prerequisites:**
- Node.js
- MySQL server

**1. Install dependencies:**
```bash
npm install
```

**2. Create the database and import schema files:**
```sql
CREATE DATABASE clinic_management;
```
Import the SQL files in order so foreign key constraints are satisfied:
```bash
mysql -u root -p clinic_management < src/databases/user.sql
mysql -u root -p clinic_management < src/databases/patient.sql
mysql -u root -p clinic_management < src/databases/doctor.sql
mysql -u root -p clinic_management < src/databases/appointment.sql
mysql -u root -p clinic_management < src/databases/note.sql
mysql -u root -p clinic_management < src/databases/report.sql
```

**3. Configure environment variables:**
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```
Required variables: `SECRET_KEY`, `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`.

**4. Start the development server:**
```bash
npm run dev
```

For production builds:
```bash
npm run build
npm start
```

**Local API base URL:**
```text
http://localhost:3000
```
(Uses `PORT` from `.env`, defaulting to `3000`.)

### Notes
- **JWT Authentication:** Protected routes require `Authorization: Bearer <token>`. Tokens contain `{ userId, role }`, are signed with `SECRET_KEY`, and expire in `1d`. Passwords are hashed with `bcryptjs` (12 salt rounds).
- **Medical Report Uploads:** Stored on disk under `uploads/reports/` with UUID filenames. Only single-file uploads (`report` field) up to **5 MB** are allowed, restricted to `.pdf` (`application/pdf`), `.jpg`/`.jpeg` (`image/jpeg`), and `.png` (`image/png`).
- **Email Notifications:** Sent asynchronously via `nodemailer` using STARTTLS (`secure: false`, default port `587`). Emails are sent to the doctor when an appointment is requested, and to the patient when it is accepted or rejected. Mail failures are logged without failing the API response.
- **Health Check:** `GET /` (mounted in `src/routes/index.ts`, implemented in `src/controllers/health.ts`) executes `SELECT 1` against MySQL. Returns `200` `{ status: "OK", message: "Server and database are running" }` when healthy, or `503` `{ status: "ERROR", message: "Database connection failed" }` if the database connection fails.
- **Validation & Authorization:** `PATCH /doctor/:patientId` runs `authorizationMiddleware`, `authorizeRole(Role.Doctor)`, `updatePatientProfileValidation`, and `updateProfileByPatientId` in order. Note that `src/validators/doctor.ts` omits the future-date check on `dob`, `nullable: true`, and the 2000-character limit on `allergies` that `src/validators/patient.ts` enforces on `PATCH /patient/me`.
