# TimeWise

**TimeWise** is a cross-platform smart schedule, focus timer, and AI productivity workspace built with **Expo (React Native + Web)**, **TypeScript**, **Zustand**, and **Firebase**.

Live Web App: [https://timewise-amber.vercel.app/](https://timewise-amber.vercel.app/)

---

## Key Features

### 1. Role-Based Isolated Workspaces
Switch your role in **Profile** between:
- **College Student** — Subjects, Lectures/Labs/Tutorials, Viva & Exam Countdowns
- **School Student** — Subjects, Class Periods/Practicals/Homework, Tests & Homework
- **Office Work** — Projects, Meetings/Deep Work/Standups, Deadlines & Reviews

Each role maintains its own isolated workspace data (subjects/projects, recurring slots, exceptions, and completion state) and adapts UI labels automatically.

### 2. Smart Timetable & One-Time Exceptions
- **Day, Week, Month, Hourly, and Year Heatmap** views
- Full **Add, Edit, and Delete** support for recurring slots and subjects/projects (including quick CRUD directly from the collapsible left sidebar)
- **One-Time Exceptions** to delay, reschedule, or cancel a single occurrence without altering your weekly template, with automatic overlap rearrangement

### 3. Hourglass Focus & Multi-Language Audio
- Animated **Hourglass Pomodoro Timer** with Desk Mode and exam/deadline countdowns
- Built-in Web Audio focus soundscapes: **Lo-Fi Rain**, **Bollywood Lo-Fi**, **Hollywood Chill**, **Tollywood**, **Kollywood**, **Punjabi Chill**, **Anime Lo-Fi**, **Classical Piano**, **Library**, and **White Noise** with volume controls
- **YouTube Audio-Only Player**: Play any favorite song or YouTube link in audio-only background mode from Hourglass Focus or via AI Buddy

### 4. AI Buddy & `"Hi TimeWise"` Voice Wake Word
- Natural language scheduling in **English & Hinglish** (e.g., `"Kal viva 2 ghante delay hai"`, `"What's my schedule today?"`, `"Make a study plan"`, `"Start 25 min focus"`, `"Play Kesariya song"`, `"Share schedule on WhatsApp"`)
- **Multi-Language Spoken Voice** (`EN (IN)`, `हिंदी`, `EN (US)`, `తెలుగు`, `தமிழ்`, `日本語`, `ES`, `FR`) while keeping the website UI strictly in English
- Global **`Hi TimeWise`** voice wake-word listener and personalized quick suggestions

### 5. Customization Studio & Interactive 3D Character Themes
- Dedicated **Customization** page separated from Profile
- Interactive 3D Canvas worlds for **Spider-Man NYC**, **Oggy & Roaches**, **Doraemon World** (with all characters & gadgets), **Shinchan Vibes**, **Barbie Dream**, **Marvel Heroes**, **Cinderella Royal**, **Harry Potter**, **Wednesday**, and **Batman Gotham**
- Custom Live Wallpaper uploader/URL support and Base Color Themes

### 6. WhatsApp Automation & Insights
- Save your WhatsApp number in **Profile** and share formatted daily schedules or reminders in one tap
- **Insights** dashboard with XP, levels, streaks, digital wellbeing ratio, daily challenges, and weekly recap

---

## Tech Stack

- **Framework**: Expo (`~51.0.38`), React Native (`0.74.5`), Expo Router (`~3.5.24`), React Native Web (`~0.19.10`)
- **Language**: TypeScript (`^5.3.3`)
- **State Management**: Zustand (`^4.5.4`)
- **Backend & Sync**: Firebase Authentication & Cloud Firestore (`firebase ^13.4.0`) with offline-first local storage
- **Icons & Graphics**: `@expo/vector-icons`, `react-native-svg`, HTML5 Canvas 3D renderer

---

## Project Structure

```text
TIMEWISE/
├── app/
│   ├── _layout.tsx               # Root layout, auth guard & global theme/font sync
│   ├── auth.tsx                  # Fixed editorial Light Paper login/signup screen
│   └── (tabs)/
│       ├── _layout.tsx           # Collapsible sidebar, subject CRUD, wake word & audio player
│       ├── index.tsx             # Home dashboard (overview stats, timeline, exams)
│       ├── timetable.tsx         # Day / Week / Month / Hourly / Heatmap timetable
│       ├── focus.tsx             # Hourglass timer, soundscapes & YouTube audio player
│       ├── assistant.tsx         # TimeWise AI Buddy chat & multi-lang voice
│       ├── insights.tsx          # Gamification, digital wellbeing & challenges
│       ├── customization.tsx     # 3D character themes, wallpapers & color palettes
│       └── profile.tsx           # Account, role switcher, WhatsApp automation & sync
├── src/
│   ├── components/               # Reusable UI, 3D canvas, modals & timetable views
│   ├── constants/                # Theme palettes & defaults
│   ├── services/                 # AI parser/TTS, sound synth, WhatsApp & Firestore sync
│   ├── stores/                   # Zustand stores (Auth, Timetable, Focus, Theme, Music)
│   ├── types/                    # TypeScript interfaces
│   └── utils/                    # Time helpers, responsive hooks & role labels
├── tests/
│   └── scheduleEngine.test.ts    # Unit tests for schedule engine & AI assistant
├── firestore.rules               # Cloud Firestore security rules
└── package.json
```

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Run Locally

```bash
# Start Web app
npm run web

# Start Expo dev server (iOS / Android / Web)
npm start
```

### Typecheck & Tests

```bash
# Run TypeScript typecheck
npm run typecheck

# Run unit tests
npm test
```

---

## Deployment

The `main` branch auto-deploys to Vercel at [https://timewise-amber.vercel.app/](https://timewise-amber.vercel.app/).
