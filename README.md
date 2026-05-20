# MediCore — Healthcare Frontend (React + Vite)

A complete React frontend for the Healthcare Backend API. Built with Vite, React Router, Axios, and a custom design system.

## Visit Site : https://appointment-backend1.netlify.app/

---

## Project Architecture

```
healthcare_frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Layout.jsx       ← Sidebar + mobile nav wrapper
│   │   │   └── Layout.css
│   │   └── ui/
│   │       ├── Modal.jsx        ← Reusable modal
│   │       └── ConfirmDialog.jsx← Delete confirmation dialog
│   ├── context/
│   │   └── AuthContext.jsx      ← JWT auth state (login/logout/register)
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   ├── AuthPages.css
│   │   ├── Dashboard.jsx        ← Stats overview
│   │   ├── Dashboard.css
│   │   ├── PatientsPage.jsx     ← Full patient CRUD
│   │   ├── DoctorsPage.jsx      ← Full doctor CRUD + card layout
│   │   ├── DoctorsPage.css
│   │   └── MappingsPage.jsx     ← Patient-doctor assignment UI
│   ├── services/
│   │   └── api.js               ← Axios instance + all API calls
│   ├── App.jsx                  ← Router + protected routes
│   ├── main.jsx
│   └── index.css                ← Global design system (CSS vars, components)
├── index.html
├── vite.config.js
├── netlify.toml                 ← Netlify deployment config
├── .env                         ← Local env (NOT committed to git)
├── .env.example                 ← Template for env vars
├── .gitignore
└── package.json
```

---

## Prerequisites

- Node.js 18+ 
- npm 
- Django backend running 

---

## Local Setup (Windows)

### Step 1 — Navigate to the frontend folder
Open a NEW PowerShell/Command Prompt window (keep backend running in the other one):
```cmd
cd C:\Users\YourName\Documents\healthcare_frontend
```

### Step 2 — Install dependencies
```cmd
npm install
```

### Step 3 — Configure environment variable
```
VITE_API_URL=http://127.0.0.1:8000
```

### Step 4 — Start the dev server
```cmd
npm run dev
```
browser at: **http://localhost:3000**


---

## How It Connects to the Backend

Everything goes through `src/services/api.js`:
- It reads `VITE_API_URL` from the `.env` file
- Attaches the JWT token automatically to every request
- Redirects to `/login` if a 401 response is received


---

## Running Both Together (Local)

Keep two PowerShell windows open simultaneously:

**Window 1 — Backend:**
```cmd
cd C:\Users\YourName\Documents\healthcare_backend
venv\Scripts\activate
python manage.py runserver
```

**Window 2 — Frontend:**
```cmd
cd C:\Users\YourName\Documents\healthcare_frontend
npm run dev
```

Then open: http://localhost:3000

---

## Features

- JWT authentication (register, login, auto-logout on token expiry)
- Protected routes (non-logged-in users redirected to login)
- Dashboard with live stats (patients, doctors, assignments)
- Patient management: add, search, edit, delete
- Doctor management: add, search, edit, delete (card layout)
- Patient-Doctor assignment: assign, view all, remove
- Search/filter on all list pages
- Mobile responsive with slide-out sidebar
- Toast notifications for all actions
- Loading skeletons while fetching data
- Confirm dialog before any delete action
