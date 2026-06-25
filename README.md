# ✝ Church Conference Management System

A complete, production-ready conference management system built with React + Vite, Firebase, and Tailwind CSS.

---

## Features

### Participant Experience
- **Register** with name + phone → get a unique QR code instantly
- **Profile page** showing points, rank, team, and attendance history
- **Leaderboard** — view participant and team rankings live

### Admin Panel
- **Activities** — create, edit, delete activities with custom point values
- **Attendance Scanner** — scan participant QR codes via camera to record attendance and award points automatically
- **Challenges** — award bonus points to an entire team (team + all members receive points)
- **Participants** — search, view, and assign participants to teams
- **Teams** — create and manage teams with colors, view members
- **Rankings** — live leaderboards for admins

### System
- 🔒 Admin-only access via Firebase Auth (email/password)
- 🚫 Duplicate attendance protection (same activity = scanned once per person)
- ⚡ Real-time updates via Firestore subscriptions
- 📱 Mobile-first, PWA-ready
- 🌐 Deployable on Vercel

---

## Folder Structure

```
church-conference/
├── public/
├── src/
│   ├── components/
│   │   ├── admin/
│   │   │   └── AdminNav.jsx          # Admin bottom nav + header
│   │   ├── participant/
│   │   │   └── ParticipantNav.jsx    # Participant bottom nav + header
│   │   └── shared/
│   │       ├── Modal.jsx             # Reusable modal dialog
│   │       ├── QRCodeDisplay.jsx     # QR code canvas renderer
│   │       ├── Spinner.jsx           # Loading spinner
│   │       ├── TeamBadge.jsx         # Colored team badge
│   │       └── Toast.jsx             # Toast notifications
│   ├── context/
│   │   └── AuthContext.jsx           # Firebase auth state
│   ├── lib/
│   │   ├── db.js                     # All Firestore operations
│   │   └── firebase.js               # Firebase initialization
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── AdminLoginPage.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminActivities.jsx
│   │   │   ├── AdminScanner.jsx      # QR camera scanner
│   │   │   ├── AdminChallenges.jsx
│   │   │   ├── AdminParticipants.jsx
│   │   │   ├── AdminParticipantDetail.jsx
│   │   │   ├── AdminTeams.jsx
│   │   │   └── AdminRankings.jsx
│   │   └── participant/
│   │       ├── RegisterPage.jsx
│   │       ├── ProfilePage.jsx
│   │       └── LeaderboardPage.jsx
│   ├── App.jsx                       # Router
│   ├── main.jsx                      # Entry point
│   └── index.css                     # Global styles + Tailwind
├── firestore.rules                   # Firestore security rules
├── firestore.indexes.json            # Required Firestore indexes
├── vercel.json                       # Vercel SPA routing
├── vite.config.js
├── tailwind.config.js
└── .env.example
```

---

## Firestore Data Model

```
participants/
  {id}/
    name: string
    phone: string
    participantCode: string       # e.g. "USR4KZ2X"
    teamId: string | null
    points: number
    createdAt: timestamp

teams/
  {id}/
    name: string
    color: string                 # red | blue | green | yellow | ...
    points: number
    createdAt: timestamp

activities/
  {id}/
    name: string
    day: string                   # "Day 1", "Day 2", ...
    points: number
    createdAt: timestamp

attendance/
  {id}/
    activityId: string
    activityName: string
    participantId: string
    participantName: string
    participantCode: string
    points: number
    teamId: string | null
    timestamp: timestamp

challenges/
  {id}/
    name: string
    teamId: string
    teamName: string
    points: number
    createdAt: timestamp
```

---

## Setup Instructions

### 1. Clone & Install

```bash
git clone <your-repo-url> church-conference
cd church-conference
npm install
```

### 2. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Add project** → follow steps
3. In the project, go to **Build → Authentication**
   - Click **Get started**
   - Enable **Email/Password** provider
4. Go to **Build → Firestore Database**
   - Click **Create database**
   - Choose **Production mode**
   - Select a location near you
5. Go to **Project Settings → Your apps**
   - Click the **Web** icon (`</>`)
   - Register app, copy the config object

### 3. Configure Environment Variables

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in your Firebase values:

```env
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123:web:abc
```

### 4. Set Up Firestore Security Rules

In Firebase Console → Firestore → Rules tab, paste the contents of `firestore.rules`.

### 5. Deploy Firestore Indexes

Install Firebase CLI and run:
```bash
npm install -g firebase-tools
firebase login
firebase init firestore   # select your project
firebase deploy --only firestore:indexes
```

Or create indexes manually in Firebase Console → Firestore → Indexes.

### 6. Create Admin Account

In Firebase Console → Authentication → Users → **Add user**:
- Enter admin email and password
- Note these credentials — you'll use them to log into `/admin/login`

### 7. Run Locally

```bash
npm run dev
```

Visit `http://localhost:5173`

---

## Deployment on Vercel

### Method 1: Vercel CLI

```bash
npm install -g vercel
npm run build
vercel --prod
```

### Method 2: GitHub + Vercel Dashboard

1. Push your code to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → **New Project**
3. Import your GitHub repo
4. Set **Framework Preset** to `Vite`
5. Add all environment variables from `.env.local` in the **Environment Variables** section
6. Click **Deploy**

> The `vercel.json` file handles SPA routing so all routes work correctly.

---

## How to Use

### Participant Flow
1. Open the website on a phone
2. Enter name and phone number → click **Register**
3. A unique QR code appears immediately
4. Show the QR code to admins at each activity to record attendance and earn points
5. View your rank and points on the Profile page
6. Check the Leaderboard to see standings

### Admin Flow
1. Go to `/admin/login` → sign in
2. **Create Teams** → Teams page → `+ Create`
3. **Create Activities** → Activities page → `+ Create`
4. **Scan Attendance** → Activities page → click 📷 Scan on any activity
   - Camera opens → participant shows QR → scan recorded automatically
5. **Award Challenges** → Challenges page → `+ Award` → select team + points
6. **Assign Teams** → Participants → click a participant → select team
7. **View Rankings** → Rankings page (live, auto-updates)

---

## Key Technical Notes

- **QR Codes** are generated client-side using the `qrcode` library
- **QR Scanning** uses `html5-qrcode` with the device camera
- **Duplicate protection** is enforced in a Firestore transaction — atomically checked before writing
- **Points** are distributed atomically using Firestore transactions to ensure consistency
- **Real-time** updates use Firestore `onSnapshot` subscriptions
- **Auth guard** redirects unauthenticated users away from all `/admin/*` routes

---

## Troubleshooting

**Camera not working in scanner?**
→ The app must be served over HTTPS (or localhost) for camera access. Vercel provides HTTPS automatically.

**Attendance transaction failing?**
→ Check that Firestore indexes are deployed. See `firestore.indexes.json`.

**Admin login failing?**
→ Make sure Email/Password auth is enabled in Firebase Console.

**Points not updating in real time?**
→ Check browser console for Firestore permission errors — ensure security rules are deployed.
