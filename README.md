<div align="center">

# 🎬 K-Shorts Studio

**One topic line → script · Korean voice-over · scene images · subtitles · background music — a finished 9:16 short**

Windows desktop app · Electron + React + TypeScript · FFmpeg / libass

![version](https://img.shields.io/badge/version-1.4.16-2563eb)
![platform](https://img.shields.io/badge/platform-Windows%2010%2F11%20x64-0ea5e9)
![electron](https://img.shields.io/badge/Electron-React%20%2B%20Vite-8b5cf6)
![license](https://img.shields.io/badge/license-MIT-22c55e)

**English** · [한국어](README.ko.md)

<img src="docs/screenshots/dashboard.png" alt="K-Shorts Studio dashboard" width="860">

</div>

> The app UI and the generated videos are in Korean. This README is in English; a Korean version is available at [README.ko.md](README.ko.md).

---

## 📌 Contents

- [Sample output](#-sample-output)
- [Screens](#-screens)
- [Features](#-features)
- [Pipeline](#-pipeline)
- [Development](#-development)
- [Building the installer](#-building-the-installer)
- [License keys and admin edition](#-license-keys-and-admin-edition)
- [Data and security](#-data-and-security)
- [Project layout](#-project-layout)
- [License](#-license)

---

## 🎞 Sample output

Three frames from a real render made **with free engines only (no API keys)**. The input script was *"Ten minutes in the morning change your day. First, drink a glass of water. Second, write down three things to do today."* (in Korean), rendered at 1080×1920.

<div align="center">
<img src="docs/screenshots/sample-frames.jpg" alt="Three frames from a real render" width="720">

<sub>Top title bar · 3-second hook · one image per sentence · keyword-highlighted subtitles</sub>
</div>

---

## 🖥 Screens

<table>
<tr>
<td width="50%" valign="top">

### ✍️ Auto short creation
Pick or type a topic and get a script, hook lines and thumbnail copy. One-click presets set the voice, subtitles, art style and background music together.

<img src="docs/screenshots/create.png" alt="Short creation screen">

</td>
<td width="50%" valign="top">

### 🎥 Video → Shorts
Upload a video to rank up to three candidate clips using local sound/scene signals, then export them as 9:16 shorts. Optionally enable OpenAI Whisper transcription and GPT-4o-mini semantic ranking to find self-contained hooks, reveals and insights. This sends audio to OpenAI and may incur API charges; it is off by default and requires confirmation. Keep or remove the original audio and mix BGM; the entered title is saved as project metadata.

<img src="docs/screenshots/video-to-shorts.png" alt="Video to shorts screen">

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ⚡ Scheduled publishing (Auto-Pilot)
At a set time and interval it plans a topic, renders, uploads to YouTube and posts the first comment. Topics already covered are skipped.

<img src="docs/screenshots/autopilot.png" alt="Auto-Pilot screen">

</td>
<td width="50%" valign="top">

### 🎨 Templates and voice presets
Choose combinations of voice, subtitle font, subtitle style, art style and BGM. Ships with 8 Korean voices, 13 art styles and 5 fonts.

<img src="docs/screenshots/presets.png" alt="Templates and voices screen">

</td>
</tr>
<tr>
<td colspan="2" valign="top">

### 🔑 AI and engine settings
All API keys are optional. Without keys the app uses a built-in rule-based script and a free image engine; with keys it can use Gemini, OpenAI, ElevenLabs, Pexels, Pixabay and more. GPU encoders (NVENC, QSV) are detected automatically.

<div align="center"><img src="docs/screenshots/settings.png" alt="AI and engine settings screen" width="720"></div>

</td>
</tr>
</table>

---

## ✨ Features

| Area | Details |
|---|---|
| 🧠 **AI script** | Hook script and scene split with a Gemini or OpenAI key; a built-in rule-based script without keys. One sentence becomes one scene, up to 8 scenes. |
| 🗣 **Korean TTS** | Edge-TTS (free) by default, ElevenLabs voices with a key. Edge-TTS installs itself on first use. |
| 🖼 **Scene images and video** | Free image generation (FLUX), Gemini Imagen, DALL·E 3, Fal, Stability, or Pexels/Pixabay stock photos and clips. Korean script lines are turned into English visual keywords first. |
| 💬 **Subtitles and titles** | libass (ASS) styles, word-level karaoke subtitles, keyword highlighting, pop-up animation, top title bar, 3-second hook intro. |
| 🎵 **Music and SFX** | Royalty-free tracks synthesized by the project (`scripts/generate-bgm.js`, `scripts/generate-sfx.js`). Music is ducked automatically under speech (sidechain compression). |
| ✂️ **Long-form → shorts** | Rank up to three clips using local sound and scene signals, with boundaries aligned to nearby silence. Optional, confirmed OpenAI Whisper + GPT-4o-mini analysis ranks transcript-based hooks, reveals and insights. Keep or remove the original audio and mix BGM. |
| 📦 **Batch creation** | Create many topics at once from a spreadsheet or list, with a selectable number of parallel renders. |
| 🗓 **Scheduling and auto-publish** | Time/interval scheduling, YouTube auto-upload and first comment, publishing calendar, Telegram notifications. |
| 🌏 **Multilingual** | Translate titles and scripts into English, Japanese and Spanish for overseas channels. |
| 🚀 **GPU acceleration** | Detects NVENC, QSV and AMF encoders and falls back to CPU (libx264). |

---

## 🆕 Latest enhancement: semantic long-form highlight discovery

Version 1.4.16 provides two ways to find short-form moments in an existing video. **Local signal analysis remains the default.** OpenAI semantic analysis is optional and requires an explicit user choice and confirmation immediately before it runs.

### Analysis modes

| | Local signal analysis (default) | OpenAI semantic analysis (optional) |
|---|---|---|
| Input | Video/audio signals inspected locally by FFmpeg | Audio extracted from the video and timestamped transcript |
| External transfer | None for this analysis path | Audio to Whisper; transcript text to GPT-4o-mini |
| Selection basis | Relative sound activity and scene changes | Self-contained hooks, useful insights, reveals and story turns |
| Result | Up to three candidates with activity scores and signal explanations | Up to three candidates with editorial scores and selection reasons |
| Default | Enabled | Off; requires a configured key, opt-in and confirmation |
| Cost | No OpenAI API charge for this analysis path | OpenAI API charges may apply |

Scores are editorial aids for prioritizing review. They do not predict or guarantee views, watch time, recommendation placement, or virality.

### Semantic-analysis pipeline

1. The user saves an OpenAI API key and opts into semantic analysis.
2. Before processing, the app asks the user to confirm that audio and transcript text will be sent to OpenAI and that API charges may apply. Cancelling sends no analysis request.
3. FFmpeg extracts mono, 16 kHz, 48 kbps MP3 audio and divides it into 10-minute chunks.
4. Chunks are sent sequentially to OpenAI Whisper `whisper-1` for timestamped transcription. Chunk-relative timestamps are offset back to absolute positions in the source video.
5. Transcript windows are ranked with GPT-4o-mini in 10-minute windows with a one-minute overlap. The model looks for hooks, insights, surprising reveals, and clear story turns, and returns candidate titles, reasons, and scores.
6. The app validates times and durations (8–45 seconds), requires a title and reason, bounds scores, removes invalid and overlapping candidates, and displays up to three.
7. The user reviews a recommendation or edits the time range, selects render options, and starts rendering.

Long videos create more transcription chunks and ranking requests, increasing cost and wait time. The current app does not estimate total charges, impose a maximum analysis duration, provide a cancel button, or show per-chunk progress. For very long videos, consider trimming the source first or using local analysis. Results can vary with audio quality and speech content.

### Local boundary alignment and rendering

- Local analysis uses FFmpeg scene-change and silence signals. When both audio and scene signals are present, relative sound activity contributes 70% and scene-change count 30%; when only one signal is available, candidates are scored from that signal.
- Candidate boundaries may move to nearby silence edges. The adjustment tolerance is the smaller of 10% of candidate duration or 2.5 seconds, and at least 80% of the original candidate duration is preserved.
- Users can choose a candidate or manually edit its start and end times.
- Render options include 9:16 smart center crop or blurred padding, keeping or removing source audio, one of five built-in BGM tracks or silence, and BGM volume control. The MP4 and any generated thumbnail are saved to the output directory and project history.
- The title-style and sound-effect controls visible on the video-analysis screen are not currently connected to this renderer. The title is saved as project metadata; rendered title overlays and those sound effects are not guaranteed and remain follow-up work.

See the [Product Requirements Document](docs/PRD.md) for detailed requirements, limits and roadmap.

---

## 🔄 Pipeline

```mermaid
flowchart LR
    A[One topic line] --> B[AI script · scene split]
    B --> C[Korean voice + word timings]
    B --> D[Images / clips per scene]
    C --> E[ASS subtitles]
    D --> F[FFmpeg compose<br/>Ken Burns · transitions]
    E --> F
    G[BGM · SFX<br/>auto ducking] --> F
    F --> H[9:16 MP4 + thumbnail]
    H --> I[YouTube upload · first comment]
```

---

## 🛠 Development

**Requirements:** Node.js 20+, Windows 10/11 64-bit. Video rendering uses the bundled `ffmpeg-static`, so no separate FFmpeg install is needed.

```bash
npm install
npm run build   # renderer (Vite) + main process (Electron)
npm start       # run
```

| Command | Description |
|---|---|
| `npm run dev` | Run with the dev server (live UI reload) |
| `npm run test:shorts-analysis` | Test signal parsing, silence alignment, semantic ranking, and overlap removal |
| `node scripts/test-features-runtime.js` | Runtime feature checks |
| `npx tsc --noEmit` | Type check |

> 💡 Edge-TTS is installed into the user folder on first use. If the PC has no Python, an embedded Python is installed as well.

### Preparing to create shorts from a video

1. Open **Video → Shorts** and select or drop a local video.
2. Local analysis works without an API key. To use OpenAI semantic analysis, save an OpenAI API key in **AI and engine settings** and enable the option.
3. Semantic analysis requires an audio track. Read and approve the data-transfer and cost notice shown before processing.
4. Review the candidates, select one, or edit the start and end times.
5. Choose the vertical framing and audio options, then render. Ensure the source and output locations have enough free disk space.

The analysis currently accepts MP4, MOV, MKV, AVI, WebM, TS, and M4V extensions. Actual decoding also depends on the codecs and integrity of the input file.

---

## 📦 Building the installer

```bash
npm run dist:win   # writes the NSIS installer and a .sha256 file to release/
```

`dist:win` always builds the **buyer edition** (`KSHORTS_EDITION=buyer`), which contains no admin-login code.

---

## 🔐 License keys and admin edition

- **Regular login:** the license server checks the key and deducts tokens per video. Server responses are verified with Ed25519 signatures.
- **Not in this repository:** the server address, the server code and the signing private key. The server address is injected at build time from `licenseServer` in `admin.local.json` or the `KSHORTS_LICENSE_SERVER` environment variable. Without it, license login does not work.
- **Admin login:** no verification value lives in the source. It is read at build time from `admin.local.json` (not committed) or the `KSHORTS_ADMIN_FNV` environment variable; without it, admin login is disabled.

```json
// admin.local.json (not committed, listed in .gitignore)
{
  "adminKeyFnv": 0,
  "licenseServer": "https://your-license-server.example"
}
```

---

## 🛡 Data and security

- Projects and settings are stored under `kshorts-data` in the Electron `userData` folder.
- API keys, tokens, secrets and the license key are encrypted with the OS key store (Windows DPAPI via Electron `safeStorage`).
- Optional semantic clip analysis sends audio to OpenAI for transcription and transcript text for ranking only after opt-in and confirmation; OpenAI API charges may apply. Local signal analysis remains the default.
- Temporary audio chunks are created in the operating system temporary directory and removed when processing exits. External processing and data retention are subject to OpenAI's terms and policies.
- Packaged builds run with `webSecurity` and `sandbox` enabled.
- External tools (ffmpeg, ffprobe) are run with argument arrays, never through a shell.
- The in-app automatic update feature has been removed. Check and install new versions manually from the release distribution path.

---

## 📌 Current scope and known limitations

- AI content and local activity scores are editorial estimates; they do not guarantee views or viral performance.
- OpenAI semantic analysis of long videos creates more API requests, cost, and wait time as duration increases. Cost estimation, a total-duration cap, cancellation, and detailed progress are not currently available.
- The Electron main process can read `OPENAI_API_KEY` from the environment, but the current UI enables the option based on a key saved in AI settings. Saving the key through the settings UI is the supported user path.
- The title-style and sound-effect controls on the video-analysis page do not currently affect rendered clips. Use a separate editor if a title overlay or those sound effects are required in the output.
- Scheduled and automatic publishing depends on external platform APIs, account permissions, and quotas. Verify account configuration and published results.

Detailed functional requirements, user flows, technical behavior, acceptance criteria, and follow-up work are in [docs/PRD.md](docs/PRD.md).

---

## 🗂 Project layout

```
kshorts-app/
├─ electron/          main process (render pipeline, TTS, image engines, license)
│  ├─ main.ts
│  └─ preload.ts
├─ src/               renderer (React + TypeScript + TailwindCSS)
│  ├─ components/     pages and modals
│  ├─ constants/      presets, voices, subtitle styles
│  └─ hooks/
├─ public/
│  ├─ bgm/            royalty-free background music (synthesized)
│  └─ sfx/            sound effects (synthesized)
├─ scripts/           build, test, audio generation and release scripts
└─ docs/screenshots/  README images
```

---

## 📄 License

[MIT](LICENSE)
