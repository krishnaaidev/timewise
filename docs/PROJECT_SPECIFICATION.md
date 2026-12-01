# TimeWise: Master Project Specification & Architecture

> **Project:** TimeWise – AI-Powered Smart Student Timetable  
> **Tagline:** *"Plan smarter. Focus deeper. Live better."*  
> **Author & Lead Developer:** Suman Krishna  
> **Platforms:** Android, iOS, Web, PWA, Tablet, Desktop (Single Codebase)  
> **Tech Stack:** Expo SDK 51+ (React Native + RN Web), Expo Router, Zustand, SQLite / Dexie, Supabase, OpenAI, Reanimated 3  

---

## 1. Executive Summary

TimeWise is a student-centric productivity platform engineered to resolve the friction between rigid calendar templates and unpredictable student routines.

### Key Innovations:
1. **Recurring Timetable + Exception Override Engine:** A one-time change (e.g. *"Viva postponed by 2 hours"*) applies only to that specific date and automatically reverts the following week without user intervention.
2. **Animated Hourglass Focus Timer:** An SVG-based fluid hourglass with falling sand streams, subject color synchronization, and audio/haptic cues.
3. **Conversational AI & Voice Assistant:** Supports natural language schedule updates in English and Hinglish with change confirmation diffs.
4. **Universal Offline-First Sync:** High-performance local caching (SQLite on native, Dexie on web) synchronized with Supabase PostgreSQL.
5. **Gamification & Digital Wellbeing:** XP leveling, streak counters with flame animations, study vs screen time metrics, and custom theme systems.

---

## 2. Complete 124-Feature Breakdown Across 19 Categories

### Category A: Timetable & Scheduling (8 Features)
- **#1 Recurring Weekly Timetable:** Set up once; repeats cyclically every week.
- **#2 Hour-wise Slot Management:** Slot customization down to specific hours and minutes.
- **#3 Multi-Subject Support:** Subject assignment with color codes and course tags.
- **#4 Break & Exercise Slots:** Dedicated blocks for non-academic wellness activities.
- **#5 Auto Date & Time Sync:** Real-time alignment with system clock and timezone.
- **#6 One-Time Exceptions (Smart Override):** Reschedule or cancel a slot for a specific date without modifying future occurrences.
- **#7 Auto Rearrange on Exception:** Intelligently shift dependent slots when an exception creates a conflict.
- **#8 Auto Revert to Normal:** Automatically display the default recurring schedule for subsequent weeks.

### Category B: Animated Hourglass Timer (9 Features)
- **#9 Animated Hourglass:** Visual SVG hourglass container with dual bulbs.
- **#10 Live Countdown (MM:SS):** Precision countdown display.
- **#11 Falling Sand Stream:** Continuous particle jet through the hourglass neck.
- **#12 Subject Color Sync:** Sand color matches current subject's brand color.
- **#13 Last-10-Second Alert:** Pulsing visual and haptic warning before time expires.
- **#14 Completion Animation:** Celebration burst and sound trigger on session completion.
- **#15 Pomodoro Mode:** 25/5 and customizable interval focus cycles.
- **#16 Mini Hourglass:** Compact persistent widget while navigating other screens.
- **#17 Viva/Exam Countdown Hourglass:** Dedicated countdowns to upcoming critical deadlines.

### Category C: Notifications & Reminders (8 Features)
- **#18 Subject Reminders:** Pre-class notifications (5m, 10m, 15m prior).
- **#19 Morning Wake-Up Alarm:** Schedule-aware daily morning alarm.
- **#20 Exercise Reminders:** Prompts to hydrate and move during scheduled breaks.
- **#21 Viva/Exam Countdown Alerts:** Phased milestone reminders before major exams.
- **#22 Action Buttons in Notifications:** Direct "Mark Done", "Snooze", or "Start Hourglass" buttons.
- **#23 Rich Notification Styles:** Expanded cards with subject badges and location details.
- **#24 AI Voice Reminders:** Spoken schedule briefings and reminders.
- **#25 Web Push Notifications:** Browser-level notifications for desktop and PWA users.

### Category D: AI Features (7 Features)
- **#26 Natural Language Commands:** Chat or voice commands (e.g., *"Kal viva 2 ghante delay hai"*).
- **#27 Change Preview & Confirmation:** Visual before-and-after diff card prior to applying schedule changes.
- **#28 Smart Free-Slot Suggestions:** AI identifies optimal gaps for revision or homework.
- **#29 Conflict Detection:** Automatic alerts when slots overlap.
- **#30 Adaptive Reminders:** Context-aware notifications based on study velocity and habits.
- **#31 Personalized Theme Suggestions:** Color recommendations aligned with subject types or moods.
- **#32 Subject Color Suggestions:** Intelligent color palette assignment to optimize readability.

### Category E: Calendar & Views (7 Features)
- **#33 Day View:** Detailed timeline of today's schedule and exceptions.
- **#34 Week View:** 7-day grid showing full weekly timetable.
- **#35 Month View:** Monthly calendar showing exception markers, exam dates, and attendance.
- **#36 Year Heatmap View:** GitHub-style activity contribution map of study hours.
- **#37 Hourly View:** High-density hour-by-hour vertical view.
- **#38 Insights Dashboard:** Aggregate charts of study hours, subjects, and completion rates.
- **#39 Screen Time vs Study Time:** Wellbeing analytics comparing device usage to active focus time.

### Category F: Themes & Customization (14 Features)
- **#40 10+ Ready-Made Themes:** Cyberpunk, Nord, Midnight OLED, Matcha, Paper, Sunset Glow, etc.
- **#41 One-Tap Theme Apply:** Instant live theme switching without app reload.
- **#42 Live Theme Preview:** Visual preview before applying a theme.
- **#43 Custom Theme Builder:** Custom primary, background, card, and accent color pickers.
- **#44 Custom Backgrounds:** Support for solid colors, gradients, and subtle wallpaper textures.
- **#45 Font Selection:** Dyslexic-friendly, modern sans, monospace, and serif typography options.
- **#46 Dark / Light / Auto Mode:** System appearance following with manual overrides.
- **#47 Scheduled Auto Theme Switch:** Dark mode at sunset or specific hours.
- **#48 Layout Density Options:** Compact, comfortable, and relaxed spacing modes.
- **#49 Multiple Saved Themes:** Storing custom user-created themes.
- **#50 Theme Sharing:** Export/import themes via JSON or shareable URL codes.
- **#51 Theme Marketplace (Future):** Community theme discovery and rating.
- **#52 Seasonal Themes:** Holiday, exam season, and event-specific themes.
- **#53 Subject-Synced Colors:** Global app accent tint dynamically matches the current active subject.

### Category G: Personalization (8 Features)
- **#54 Personalized Splash Screen:** Dynamic welcome greeting with student's name and streak.
- **#55 Onboarding Quiz:** Profile setup collecting major/stream, semester, and study preferences.
- **#56 Dynamic Home Dashboard:** Adaptive cards displaying "Now", "Next", and quick actions.
- **#57 Contextual Greeting Cards:** Time-of-day greetings (e.g., *"Good morning, Suman"*).
- **#58 Mood-Based Backgrounds:** Calming hues matched to student's self-reported focus state.
- **#59 Smart AI Cards:** AI-driven suggestions ("You have a free 2-hour window before Physics lab").
- **#60 Streak & Gamification:** Persistent streak badge and daily commitment status.
- **#61 Daily Progress Tracker:** Percentage completion bar of today's scheduled tasks.

### Category H: Cross-Platform Support (12 Features)
- **#62 Android App:** Native Android build via EAS.
- **#63 iOS App:** Native iOS build via EAS.
- **#64 Web Browser App:** Responsive single-page application.
- **#65 Progressive Web App (PWA):** Installable web app with offline service worker.
- **#66 Tablet Layout:** Multi-pane master-detail view for iPads and Android tablets.
- **#67 Desktop Layout:** Optimized wide-screen layout with collapsible side navigation.
- **#68 Responsive UI:** Adaptive layouts across mobile, foldable, tablet, and ultra-wide screens.
- **#69 Deep Linking:** Direct URL paths for specific slots, subjects, and settings (`timewise://...`).
- **#70 Keyboard Shortcuts:** Quick navigation and action shortcuts on desktop and web.
- **#71 Command Palette (Ctrl+K / Cmd+K):** Universal quick-search and command modal.
- **#72 Cloud Sync:** Multi-client state synchronization via Supabase PostgreSQL.
- **#73 Offline Support:** Complete offline functionality with automatic outbox sync upon reconnection.

### Category I: Authentication & Data (5 Features)
- **#74 Email & Password Auth:** Standard credential registration and login.
- **#75 Google OAuth:** One-tap sign-in with Google.
- **#76 Secure Storage:** Hardware-backed key/token storage (`expo-secure-store` / encrypted storage).
- **#77 Multi-Device Sync:** Consistent state across phone, tablet, and laptop.
- **#78 Backup & Restore:** Encrypted manual JSON export and restore of all timetable data.

### Category J: Settings & Miscellaneous (6 Features)
- **#79 Settings Screen:** Centralized preferences management.
- **#80 Profile Management:** User avatar, name, institution, and semester information.
- **#81 Notification Permissions Manager:** In-app status checking and toggle helpers.
- **#82 Multi-Language Support (12 Languages + RTL):** English, Hindi, Marathi, Tamil, Telugu, Bengali, Gujarati, Kannada, Malayalam, Punjabi, Urdu (RTL), and Hinglish.
- **#83 Internal Analytics:** Privacy-preserving local metrics on feature adoption and crash diagnostics.
- **#84 Help & Feedback:** In-app feedback form, FAQ, and bug submission.

### Category K: Voice & AI Assistant (2 Features)
- **#85 Voice Assistant (STT & TTS):** Speech-to-text input and natural text-to-speech output.
- **#86 AI Assistant (Conversational Agent):** Conversational assistant capable of answering schedule queries.

### Category L: Gamification (7 Features)
- **#87 XP & Leveling System:** Earn XP for completing focus sessions, attending classes, and keeping streaks.
- **#88 Streak Tracker with Flame Animation:** Multi-tier animated flame for consecutive active days.
- **#89 Badges & Achievements:** Unlockable milestones (e.g., *"Focus Master"*, *"Early Bird"*).
- **#90 Daily Challenges:** Dynamic micro-goals (e.g., *"Complete 2 hours of study today"*).
- **#91 Leaderboard (Friends):** Weekly XP leaderboard among study buddies.
- **#92 Progress Rings & Confetti:** Visual circular rings with confetti bursts upon daily goal achievement.
- **#93 Loot Boxes / Mystery Rewards:** Gamified mystery rewards unlocking theme colors or badges.

### Category M: Animations & Micro-interactions (7 Features)
- **#94 Smooth Task Completion Animations:** Satisfying checkbox and dismiss micro-interactions.
- **#95 Live "NOW" Time Line:** Horizontal real-time indicator on day and week timelines.
- **#96 Floating Particles Background:** Ambient canvas particles in focus mode.
- **#97 Drag-to-Reschedule with Elastic Animation:** Interactive slot repositioning with spring physics.
- **#98 Theme Transition Animation:** Smooth color interpolation when changing themes.
- **#99 Hourglass Completion Burst:** Radial particle explosion when timer completes.
- **#100 Swipe Cards for Tasks:** Swipeable cards for rapid slot completion or deferral.

### Category N: Sound & Haptics (4 Features)
- **#101 Sound Effects Library:** Gentle chimes for start, stop, alerts, and achievements.
- **#102 Haptic Feedback:** Tactile feedback on taps, countdown finishes, and drag events.
- **#103 Background Focus Sounds:** White noise, rain, library, and lo-fi ambient tracks.
- **#104 Voice Personality:** Configurable assistant vocal styles (Supportive, Energetic, Calm).

### Category O: AI Assistant Personality (5 Features)
- **#105 Fun AI Assistant Character:** Engaging mascot with expressive state representations.
- **#106 Motivational Quotes After Tasks:** Contextual inspirational quotes post-focus session.
- **#107 Mood-Based AI Responses:** Empathic responses adjusted to user stress or exam proximity.
- **#108 Easter Eggs in Chat:** Playful responses to special greetings or student memes.
- **#109 Voice Assistant with Emotions:** Varied pitch and intonation reflecting excitement or encouragement.

### Category P: Surprises & Events (5 Features)
- **#110 Seasonal Themes & Events:** Automated holiday greetings and festive design touches.
- **#111 Birthday Surprise:** Confetti, custom banner, and birthday greeting on user's birthday.
- **#112 Random Motivational Pop-ups:** Occasional uplifting affirmations during heavy study blocks.
- **#113 "Wrapped" Monthly Recap:** Spotify-style summary of focus hours, top subjects, and streaks.
- **#114 Milestone Celebrations:** Visual fanfares for 10-day, 50-day, 100-day streaks.

### Category Q: Social Features (3 Features)
- **#115 Study Buddy System:** Pair with classmates to view mutual focus status and study alongside.
- **#116 Share Achievements:** Generate styled share cards for Instagram/WhatsApp.
- **#117 Theme Sharing:** Share custom theme links directly with peers.

### Category R: Fun Customization (5 Features)
- **#118 Animated Avatars:** Expressive student avatars reflecting current level and mood.
- **#119 Widget on Home Screen:** iOS and Android home screen widgets displaying current and next slot.
- **#120 Live Wallpaper Mode:** Ambient clock and hourglass mode for docked tablets and desktops.
- **#121 Fun Subject Icons:** 100+ specialized academic subject icons and stickers.
- **#122 Coins & Shop:** In-app virtual coins earned via study time to redeem avatars and themes.

### Category S: Focus Fun (2 Features)
- **#123 Pomodoro with Gamified Rewards:** Extra XP multiplier and coin drops during Pomodoro streaks.
- **#124 Focus Music Player:** Integrated ambient player with volume control and soundscapes.

---

## 3. Architecture & Tech Stack Matrix

```
┌─────────────────────────────────────────────────────────────┐
│                 Expo SDK 51+ (Universal)                   │
├──────────────────────────────┬──────────────────────────────┤
│       Mobile Native          │       Web / Desktop / PWA    │
│  (React Native + Reanimated) │   (React Native Web + DOM)   │
├──────────────────────────────┼──────────────────────────────┤
│ SQLite (expo-sqlite)         │ IndexedDB (Dexie.js)         │
│ @react-native-voice/voice    │ Web Speech API               │
│ expo-speech                  │ Web SpeechSynthesis          │
│ expo-notifications (FCM/APN) │ Service Worker Push API      │
│ expo-haptics                 │ navigator.vibrate fallback   │
│ expo-secure-store            │ Web Crypto API               │
└──────────────────────────────┴──────────────────────────────┘
                               │
               Zustand Unified State Engine
                               │
            Supabase PostgreSQL + Edge Functions
```

---

## 4. 6-Phase Development Roadmap

| Phase | Duration | Scope | Key Features | Target Milestone |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1** | Weeks 1–3 | Foundation & MVP | #1–5, #18, #22, #23, #33, #34, #62–64, #68, #74–76, #79–81, #84 | **v0.1 Alpha** (Functional MVP) |
| **Phase 2** | Weeks 4–6 | Exceptions & Hourglass | #6–8, #9–14, #16, #17, #19–21, #35, #36, #38, #61 | **Hourglass Preview** (Full Core Loop) |
| **Phase 3** | Weeks 7–8 | Themes & Personalization | #40–49, #52, #53, #54–60, #82 (12 Languages + RTL) | **v0.5 Beta** (Themed, Multilingual) |
| **Phase 4** | Weeks 9–10 | AI & Voice Assistant | #24, #26–32, #37, #39, #85, #86, #104–109 | **AI Preview** (Conversational Schedule Engine) |
| **Phase 5** | Weeks 11–12 | Cross-Platform & Deploy | #25, #65–67, #69–71, #72, #73, #77, #78, #83 | **v0.9 RC** (Synced, Multi-device, PWA) |
| **Phase 6** | Weeks 13–15 | Gamification & Polish | #15, #50, #51, #87–103, #110–124 | **v1.0 Public Release** (Stores + Web) |

---

## 5. Work Schedule Breakdown

- **Monday – Friday:** 4 hours/day (20 hours/week)
- **Saturday:** 6 hours/day (6 hours/week)
- **Sunday:** Rest / Buffer (0–3 hours)
- **Total Weekly Output:** ~26 hours/week
- **Project Total:** ~390 focused engineering hours over 15 weeks
