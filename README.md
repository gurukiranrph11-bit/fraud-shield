# Fraud Shield — Stage 02 ("The Hook") Multimodal Scam & Deepfake Defense

**Fraud Shield** is a real-time multimodal scam, deepfake, and social-engineering triage console built for **Stage 02 ("The Hook")**—the critical moment when an attacker uses artificial urgency, authority spoofing, or isolation pressure to override rational verification.

Built with **React 19**, **Vite**, **Tailwind CSS v4**, **Three.js**, and **Gemini 3.8 Flash** (`@google/genai`).

---

## Core Features

1. **Red-Flag Highlighter**
   - Extracts and highlights exact manipulative phrases (`Inspector Deshmukh / Cyber Cell`, `do not inform anyone`, `send ₹45,000 immediately`, `don't call my regular number`) as severity-tagged chips (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`) across both the HUD telemetry panel and the Playbook view.
2. **Scammer's Next Move Predictor**
   - Maps each message or media sample onto a 4-stage social-engineering progression timeline:
     - `01 Approach` → `02 Panic Hook` → `03 Isolation` → `04 Extraction`
   - Highlights active escalation steps (`current_step`), quantifies `hook_tactics` (`Voice/Face Spoof %`, `Urgency Manip. %`, `Sender Integrity %`), and surfaces the top 2 predicted moves (`nextMoves`).
3. **Parent / Calm Mode**
   - One-click **Calm Mode** toggle in the top HUD bar hides technical telemetry (`LATENCY`, `FS-v4.2`, `SIGNAL WAVEFORM TRACE`, percentage rings) and switches to a high-contrast, single-focus `18px–22px` layout featuring an unmistakable banner (`STOP — LIKELY SCAM`, `PAUSE & VERIFY`, `LOOKS SAFE`), **"What They Will Try Next"**, 3 big numbered action steps (including India Cyber Crime Helpline `1930`), and a **🔊 Read Aloud** button (`window.speechSynthesis`).

---

## Architecture & Visual Highlights

- **Sci-Fi HUD Console**: Chamfered dark-navy console (`#060D1F`), glowing `#00E5FF` side-wing brackets, and a 3-column bento workspace (`Evidence Input`, `Shield3D` centerpiece, `Threat Assessment`).
- **Interactive 3D `Shield3D` Core (`src/components/Shield3D.jsx`)**: Procedural Three.js geometric shield, orbiting additive security rings, particle cloud, and scanning radar sweep + equalizer waveform bars reactive to `idle`, `scanning`, `safe`, `verify`, and `high_risk`.
- **3D Glass Shatter View Transition (`src/components/GlassTransition.jsx`)**: 48 dark-tinted (`#061229`) triangular 3D glass shards with glowing `#00E5FF` edges radiating from click coordinates across tabs (`Scanner`, `Live Verdict & Playbook`, `Threat Log`) and primary navigation actions.

---

## Gemini 3.8 Flash Setup (For Evaluators)

All Gemini API logic is isolated in [`src/services/gemini.js`](src/services/gemini.js) using the official `@google/genai` SDK (`gemini-3.8-flash` with structured JSON `responseSchema` and multimodal `inlineData` support).

### Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   Create or update `.env.local` in the project root (already gitignored via `.gitignore`):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   ```
   > **Instant Evaluation Fallback:** If `VITE_GEMINI_API_KEY` is omitted or unreachable, `analyzeEvidence` seamlessly falls back to deterministic local forensic analysis—so the 3 India-specific demo presets (**Digital Arrest (Fake CBI)**, **Cloned Relative (UPI)**, **Genuine Bank Alert (Safe)**) and custom inputs work immediately with zero setup errors.

3. **Run locally**
   ```bash
   npm run dev
   ```

4. **Lint & Production Build**
   ```bash
   npm run lint
   npm run build
   ```
