# 🎙️ Shikayat Bolo ("Speak Your Complaint")

> **Your voice. Your complaint. Your right.**  
> *AI-Powered Voice-First Grievance Intelligence & Resolution Platform for Electricity Consumers*

[![Built with FastAPI](https://img.shields.io/badge/Backend-Python%20FastAPI-009688?style=flat-square)](https://fastapi.tiangolo.com/)
[![Built with React](https://img.shields.io/badge/Frontend-React%20%2B%20Tailwind%20CSS-2563eb?style=flat-square)](https://react.dev/)
[![Languages](https://img.shields.io/badge/Languages-Gujarati%20%7C%20Hindi%20%7C%20English-d97706?style=flat-square)](#multilingual-voice-flow)
[![Zero Typing](https://img.shields.io/badge/Accessibility-100%25%20Voice--First-15803d?style=flat-square)](#accessibility--edge-case-resilience)

---

## 1. Executive Summary

Millions of rural and semi-urban electricity consumers—farmers, daily-wage workers, small shopkeepers, and senior citizens—periodically receive inflated electricity bills (e.g., **₹2,800** instead of their usual **₹600**). Filing a formal dispute today requires visiting a DISCOM office, paying a typist **₹50–₹100**, and losing half a day's wages. Many give up and overpay.

**Shikayat Bolo** removes literacy, language, and digital barriers. A citizen speaks naturally in **Gujarati, Hindi, or mixed English**, and the AI assistant:
1. Extracts billing details from regional speech or an optional bill photo (**OCR**),
2. **Reads back every number** (amounts, grouped consumer number, month) for explicit voice confirmation,
3. Detects billing anomalies (**+366.7% / 4.7× spike**) and retrieves official **GERC / DISCOM** grievance rules via **RAG**,
4. Generates a formal English complaint letter to the **Executive Engineer**,
5. Simulates submission (`SB-XXXXX`), enables **1-tap WhatsApp sharing**, and provides a **7-day resolution & escalation tracker**.

---

## 2. System Architecture

```mermaid
flowchart LR
    U["Citizen (360px Mobile UI)"] -->|Web Speech API gu-IN / hi-IN / en-IN| FE["React + Tailwind Frontend"]
    U -->|Optional Bill Photo| FE
    FE -->|REST JSON| API["Python FastAPI Backend"]
    API --> NLU["Multilingual NLU + Claude API"]
    API --> OCR["Bill OCR & Anomaly Engine"]
    API --> RAG["GERC / DISCOM Policy RAG"]
    API --> EV["Readiness Score & Evidence Validator"]
    API -->|Formal Letter & Tracking ID| FE
    FE -->|TTS 0.85x + WhatsApp Share| U
```

---

## 3. Core Capabilities

| Capability | Description |
| :--- | :--- |
| **AI Splash & 360px Mobile-First UI** | Animated AI voice splash screen, `128px` pulsing mic button, `22px+` assistant prompts, `24px+` live transcript, and `64px` Repeat / Start Over controls. |
| **Multilingual Voice State Machine** | Guided 8-step flow (`LANGUAGE → BILL_AMOUNTS → CONSUMER_NO → MONTH → METER → REASON → REVIEW → SUBMITTED`) in Gujarati, Hindi, and English. |
| **Zero-Hallucination Read-Back** | Every amount, month, and consumer number (spoken in groups of 3) is read back aloud for `"Ha"` / `"Na"` confirmation before saving. |
| **Bill Photo OCR & Anomaly Detection** | `POST /api/ocr-bill` extracts bill fields and flags abnormal spikes (e.g. `+366.7% / 4.7×`) with responsible verification wording. |
| **Complaint Readiness & Evidence Engine** | `POST /api/analyze` computes a transparent `0–100` completeness score and tags claims as *Verified from document*, *User-confirmed*, or *Unverified*. |
| **RAG Official Policy Citations** | Retrieves verified **GERC CGRF**, **CEA Supply Code**, and **Electricity Act Sec. 42** escalation rules with source citations. |
| **Hackathon Judge View & Demo Mode** | Desktop side-by-side telemetry showing live `/api/extract` JSON, bill spike math, 1-click edge-case simulators, and mic-free **Auto Demo Mode**. |

---

## 4. Accessibility & Edge-Case Resilience

- **Mixed-Language Number Parsing**: Converts Gujarati, Hindi, and English number words in one sentence (`"2800 ane chhaso"` → `2800`, `600`).
- **Noise & Low Confidence (`< 0.6`)**: Prompts user to move to a quieter place; after 3 failures on a step, reveals `64px` Yes/No buttons and a numeric keypad.
- **Silence Handling**: Repeats the prompt after 6s of silence; pauses cleanly after another 6s.
- **Barge-In / Interruptions**: Tapping the mic while the assistant speaks cancels TTS immediately and starts listening.
- **Correction Loops**: Re-runs only the disputed field; after 2 corrections, switches to one-digit-at-a-time prompting.

---

## 5. Tech Stack

- **Frontend**: React 19, Vite 7, Tailwind CSS 4, Lucide Icons, Web Speech API (`SpeechRecognition` & `speechSynthesis`)
- **Backend**: Python 3.13, FastAPI, Uvicorn, Pydantic, HTTPX
- **AI / NLU**: Optional Anthropic Claude API (`ANTHROPIC_API_KEY`) with deterministic rule-based multilingual NLU & OCR fallback
- **Testing**: `pytest` (FastAPI `TestClient` + NLU unit tests)

---

## 6. Project Structure

```text
├── backend/
│   ├── main.py          # FastAPI app, REST endpoints & static dist serving
│   ├── nlu.py           # Gujarati/Hindi/English number, digit, month & reason NLU
│   ├── rag.py           # GERC/DISCOM RAG knowledge base & Readiness/Evidence engine
│   ├── requirements.txt # Python dependencies
│   └── test_api.py      # Automated pytest suite
├── src/
│   ├── components/
│   │   ├── SplashScreen.jsx     # Animated AI voice splash screen
│   │   ├── JudgePanel.jsx       # Desktop live AI telemetry & edge-case simulators
│   │   ├── FallbackControls.jsx # 64px accessible fallback keypad & buttons
│   │   └── Waveform.jsx         # Animated listening/speaking waveform
│   ├── i18n/messages.js         # Gujarati, Hindi & English warm elder-tone prompts
│   ├── services/
│   │   ├── api.js               # FastAPI client
│   │   ├── speech.js            # Web Speech STT/TTS wrapper (0.85x rate)
│   │   └── demoScript.js        # Mic-free Demo Mode script
│   └── App.jsx                  # Voice state machine & 360px mobile-first UI
├── HACKATHON_PITCH.md           # 5-minute demo script & judge Q&A
└── package.json
```

---

## 7. Quickstart (Local Development)

### Prerequisites
- **Node.js 20+** and **Python 3.11+**

### 1. Backend Setup (Python FastAPI)
```powershell
python -m venv .venv
.venv\Scripts\pip.exe install -r backend/requirements.txt
```

### 2. Frontend Setup & Production Build
```powershell
npm install
npm run build
```

### 3. Run the Application
```powershell
.venv\Scripts\uvicorn.exe backend.main:app --host 127.0.0.1 --port 8000
```
Open **http://127.0.0.1:8000** in Google Chrome. Click **Demo** in the top-right to run the full end-to-end voice flow without a microphone.

*(Optional)* Enable live Claude API NLU & Vision OCR:
```powershell
$env:ANTHROPIC_API_KEY="your-api-key"
.venv\Scripts\uvicorn.exe backend.main:app --host 127.0.0.1 --port 8000
```

### 4. Run Automated Tests
```powershell
.venv\Scripts\pytest.exe backend/test_api.py -v
```

---

## 8. API Reference

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/health` | `GET` | Service health and Claude API status |
| `/api/extract` | `POST` | Extract structured complaint fields from multilingual speech |
| `/api/ocr-bill` | `POST` | Extract bill fields & calculate anomaly spike from uploaded bill photo |
| `/api/analyze` | `POST` | Compute Readiness Score (`0–100`), Evidence tags, and RAG policy citation |
| `/api/letter` | `POST` | Generate formal English complaint letter to the Executive Engineer |
| `/api/submit` | `POST` | Simulate DISCOM submission and return tracking ID (`SB-XXXXX`) |
| `/api/status/{id}` | `GET` | Return 4-stage 7-day resolution timeline |

---

## 9. Pilot Plan & Future Roadmap

- **Pilot Target**: 5,000 households across 2 Gujarat talukas (Saurashtra / Kathiawad)
- **Success Metrics**: `80%+` completion rate • `< 5 min` per complaint • `95%+` number accuracy after read-back
- **Next Phase**: Toll-free **IVR phone-call mode** (no smartphone required), offline draft queueing, and expansion to water, gas, and municipal grievances.
#   s h i k a y a t - b o l o  
 