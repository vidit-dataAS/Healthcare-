# 🩺 MediBot — AI Medical Health Chatbot

An AI-powered healthcare assistant built with **Next.js 14 (App Router)**, **Tailwind CSS**, **Framer Motion**, **React Icons**, and **Recharts**. It offers an AI chat with hands-free voice, an image-based AI Doctor, a symptom checker, and a health-metrics dashboard.

Brand palette: `#050b2c` (navy), `#ffa509` (amber), `#ffffff` (white).

## 📸 Screenshots

![MediBot homepage](screenshots/home.jpg)

| AI Chat — with hands-free Call | Health Dashboard |
|:---:|:---:|
| ![AI Chat](screenshots/chat.jpg) | ![Health Dashboard](screenshots/dashboard.jpg) |

| Symptom Checker | AI Doctor — Vision & Voice |
|:---:|:---:|
| ![Symptom Checker](screenshots/symptom-checker.jpg) | ![AI Doctor](screenshots/ai-doctor.jpg) |

## ✨ Features

- **Branded homepage** — animated hero, feature cards, how-it-works, and call-to-action.
- **AI Chat** (`/chat`) — Gemini-powered chat with:
  - **Voice input** (speech-to-text) and optional **spoken replies** (text-to-speech) via the Web Speech API.
  - A hands-free **Call** mode (the voice agent, built right into the chat): tap **Call** and just talk — MediBot transcribes you, answers with Gemini, speaks the reply aloud, then listens again.
  - A **model fallback chain** for reliability: it uses `gemini-2.5-flash`, automatically drops to `gemini-flash-lite-latest` if the free daily quota is hit, and only then to a built-in offline responder — so the chat keeps working.
- **AI Doctor — Vision & Voice** (`/ai-doctor`) — upload a photo (skin, rash, eye, etc.), ask by voice or text, and get a doctor-style analysis read aloud. Uses **Gemini multimodal**. Inspired by the Python [ai-doctor-2.0-voice-and-vision](https://github.com/AIwithhassan/ai-doctor-2.0-voice-and-vision) project.
- **Symptom Checker** (`/symptom-checker`) — enter symptoms plus age, gender, duration, severity, and any existing conditions, and get probable conditions, a severity read, and sensible next steps.
- **Health Dashboard** (`/dashboard`) — track blood pressure, blood sugar, weight, and medications with interactive charts. Add new readings and medications, tick off doses, and medication reminders **reset automatically each day**.
- **Demo auth** (`/login`) — a lightweight localStorage sign-in standing in for NextAuth.

### Server-side Whisper (optional)

An `/api/transcribe` route transcribes recorded audio with **Groq `whisper-large-v3`** — a faithful port of the original Python `transcribe_with_groq`, using the browser's MediaRecorder in place of PortAudio/FFmpeg. Set `GROQ_API_KEY` to enable it.

## 🚀 Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### Enable real AI (optional)

The app runs fully without any keys using a built-in offline medical responder. To enable real AI:

```bash
cp .env.example .env.local
```

Then add your keys to `.env.local`:

```bash
GEMINI_API_KEY=your_gemini_key   # chat, AI Doctor, symptom checker
GROQ_API_KEY=your_groq_key       # optional — Whisper transcription
```

Get a Gemini key from **Google AI Studio** and a Groq key from the **Groq Console**. Restart the dev server after adding them.

## 🧱 Tech stack

| Area | Choice |
|------|--------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Icons | React Icons |
| Charts | Recharts |
| AI (text + vision) | Google Gemini (`@google/generative-ai`) with offline fallback |
| Speech-to-text | Web Speech API (browser) + Groq Whisper (`/api/transcribe`) |
| Text-to-speech | Web Speech API (browser) |

## 📁 Structure

```
app/
  layout.jsx                # Root layout: nav, footer, auth provider
  page.jsx                  # Homepage
  chat/page.jsx             # AI chat + hands-free voice (Call mode)
  ai-doctor/page.jsx        # Vision + voice image analysis
  symptom-checker/page.jsx  # Symptom checker
  dashboard/page.jsx        # Health charts + medication reminders
  login/page.jsx            # Demo auth
  voice-agent/page.jsx      # Legacy route → redirects to /chat
  api/chat/route.js         # Gemini chat (+ voice mode) with model fallback
  api/vision/route.js       # Gemini multimodal image analysis
  api/transcribe/route.js   # Groq Whisper speech-to-text
components/                 # Navbar, Footer
lib/
  auth.jsx                  # Demo auth context (localStorage)
  useSpeech.js              # Web Speech recognition hook
  useRecorder.js            # MediaRecorder audio capture
```

## 🔌 Taking it to production

This build runs with **zero external credentials** (thanks to the offline fallback) and scales up as you add keys and services:

- **Auth** — replace `lib/auth.jsx` with NextAuth (`SessionProvider`, OAuth providers, JWT sessions).
- **Database** — persist metrics, medications, and chat history to MongoDB/Postgres instead of `localStorage`, scoped per user (patient / doctor roles).
- **AI** — supply `GEMINI_API_KEY` (and `GROQ_API_KEY` for Whisper). For heavy traffic, enable billing on the Google Cloud project to lift free-tier daily limits.

---

> ⚠️ MediBot is a demo and does not provide professional medical advice. Always consult a qualified healthcare provider.
