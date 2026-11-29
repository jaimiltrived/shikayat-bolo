# Shikayat Bolo — Hackathon Winning Kit

## 1. 60-Second Opening Pitch
> "Every few months, millions of rural and semi-urban households in India receive an electricity bill 4–5× higher than normal—say ₹2,800 instead of ₹600. To dispute it, farmers and daily-wage workers must find a typist, pay ₹50–100, and lose half a day's wages at the DISCOM office. Most give up and overpay.
>
> **Shikayat Bolo** ('Speak your complaint') lets anyone file a formal electricity bill complaint **100% by voice** in Gujarati, Hindi, or mixed English—with **zero typing**. Our Python FastAPI + AI pipeline extracts amounts, consumer numbers, and reasons from regional dialects, **reads every number back for 95%+ accuracy**, generates a formal English complaint letter to the Executive Engineer, and tracks the 7-day resolution."

---

## 2. 5-Minute Live Demo Script (Open http://127.0.0.1:8000 in Chrome)

### Minute 0:00 – 1:00 | Hook & Problem
- Show the **360px mobile-first UI** on the left and the **Hackathon Judge View** on the right.
- Point out: *No keyboard, 128px mic button, 22px+ high-contrast text, Gujarati/Hindi/English switcher.*

### Minute 1:00 – 2:30 | Voice Flow (Auto Demo Mode)
- Click **Demo** in the top-right header.
- Narrate as it runs:
  1. **Language**: Selects Gujarati automatically.
  2. **Mixed-Language Amounts**: `"Mane 2800 no bill aavyo, pehla chhaso aavto"` → Watch the **Bill Anomaly Detector** on the right light up: **`₹2,800 vs ₹600 • +₹2,200 Overcharge • 4.7× Spike Detected`**.
  3. **Read-Back Confirmation**: Every number is read back in the user's language (`"Ha"` to confirm).
  4. **Consumer Number**: Grouped in 3s (`Chaar-ek-paanch, saat-aath-be`).
  5. **Month, Meter (skippable), Reason**: Classifies `"મીટર ખરાબ છે"` → `faulty_meter`.

### Minute 2:30 – 3:30 | Edge Cases (Click the Judge View Simulators!)
- Click **Start Over**, then use the **Quick Edge-Case Simulators** on the right:
  - Click **Test Noise (<0.6 conf)**: Shows immediate quiet-place hint + spoken prompt; after 3 failures, large 64px fallback keypad/buttons appear automatically.
  - Click **Say "Na" (Correction)**: Shows how the assistant re-asks only that field (and switches to one-digit-at-a-time after 2 corrections).

### Minute 3:30 – 4:30 | Submission, WhatsApp & 7-Day Follow-Up
- In the **Submitted** screen:
  - Show the complaint ID (`SB-XXXXX`) spoken digit-by-digit.
  - Show **Send copy on WhatsApp**, **Copy Letter**, and **Save Letter**.
  - Click **Hear 7-day status call (Demo)** to show the 4-stage DISCOM resolution timeline (`Day 1` → `Day 7`) and officer callback audio.

### Minute 4:30 – 5:00 | Pilot & Scale
- Point to the **Gujarat Pilot** card: **5,000 households across 2 talukas**, targeting **80%+ completion**, **< 5 min per complaint**, and **Toll-Free IVR** next so even feature-phone users without internet can call and speak.

---

## 3. Judge Q&A Cheat Sheet

- **Q: What if the electricity company (DISCOM) ignores the complaint?**
  - *A:* Our pilot partners directly with a taluka sub-division and a named Junior Engineer, plus every complaint gets a timestamped `SB-XXXXX` ID and 7-day follow-up escalation.
- **Q: How do you handle regional dialects like Kathiawadi Gujarati or noisy villages?**
  - *A:* Three layers: (1) Python NLU + Claude API cleanup for mixed-language number words (`chhaso`, `chhe sau`, `600`), (2) mandatory read-back confirmation on every number, and (3) automatic 64px button/keypad fallback after 3 low-confidence attempts.
- **Q: Why a web app instead of a native app?**
  - *A:* Target users have low-storage Android phones—a link opens instantly with zero install, and our next phase adds a **Toll-Free IVR phone-call** interface on top of the exact same FastAPI backend.

---

## 4. Short Submission Prompt (~600 words for Hackathon Form)

Build a mobile-first, voice-first web app prototype called "Shikayat Bolo" ("Speak your complaint") with a React + Tailwind frontend and Python FastAPI backend. It helps farmers, daily-wage workers, small shopkeepers, and elderly citizens in India file a wrong electricity bill complaint entirely by speaking, with zero typing required.

Users speak Gujarati, Hindi, or mixed English (e.g., "bill", "meter", "reading") in noisy environments on budget Android phones. Default language is Gujarati.

Architecture:
- Frontend: Single-page React + Tailwind app (360px mobile-first layout) using Web Speech API (`gu-IN`, `hi-IN`, `en-IN`) for speech recognition and `speechSynthesis` at 0.85 rate for spoken prompts.
- Backend: Python FastAPI server providing `/api/extract` (Claude API with rule-based multilingual NLU fallback), `/api/letter` (formal English complaint letter generator), `/api/submit` (2-second simulated DISCOM submission returning `SB-XXXXX` and bill spike analysis), and `/api/status/{id}` (7-day follow-up timeline).

UI & Accessibility:
- 128px circular mic button (green ready, red stop, pulsing when listening), animated waveform, 22px+ assistant text, 24px+ live transcript, 64px Repeat and Start Over buttons, and a `ગુજ / हिं / EN` language switcher.
- No keyboard by default; 64px fallback Yes/No buttons and numeric keypad appear only after 3 failures on a step.
- Desktop Judge View alongside the 360px phone frame displaying live FastAPI NLU JSON, bill anomaly spike detection, edge-case simulators, and pilot impact metrics.

Voice Flow State Machine (`LANGUAGE -> BILL_AMOUNTS -> CONSUMER_NO -> MONTH -> METER -> REASON -> REVIEW -> SUBMITTED`):
1. Language selection by voice.
2. Current and usual bill amounts with mixed-language number word parsing (`chhaso` -> 600) and read-back confirmation.
3. Consumer number digits read back in groups of three.
4. Billing month/year extraction and confirmation.
5. Optional skippable meter reading.
6. Reason classification (`faulty_meter`, `extra_charge`, `wrong_reading`, `other`).
7. Formal English letter to the Executive Engineer requesting review within 7 days, with targeted field-only editing on "No".
8. Simulated submission with digit-by-digit complaint ID readout, WhatsApp share button, letter copy/download, 7-day status call demo, and Demo Mode for mic-free judging.
