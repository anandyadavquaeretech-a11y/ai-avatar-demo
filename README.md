# 🤖 AI Avatar Framework

A high-performance, client-side Next.js framework for rendering interactive 3D avatars with real-time text-to-speech (TTS) and lip-syncing. Built specifically as a validation repository to test zero-latency browser-based inference.

## 🚀 Key Features

*   **Zero Backend Required:** All 3D rendering and neural voice generation happen entirely locally in the user's browser, ensuring absolute privacy and zero server compute costs.
*   **WASM Voice Engine:** Powered by **Piper TTS** (`@realtimex/piper-tts-web`), a highly optimized text-to-speech neural network running via WebAssembly on the edge.
*   **Parallel Audio Streaming:** Implements a custom gapless Web `AudioContext` scheduler. Long texts are chunked by sentence and generated asynchronously, meaning the avatar begins speaking instantly while crunching the rest of the paragraph in the background.
*   **Reactive 3D Rendering:** Uses `@react-three/fiber` and `@pixiv/three-vrm` to render `.vrm` standard anime/humanoid avatars.
*   **Procedural Animation:** Includes built-in idle breathing, random procedural blinking, and smooth expression interpolation (lerping).

---

## 🏗️ Architecture Flow

1.  **UI / Input:** User types a message and clicks "Speak", or selects an emotional state (e.g., Happy, Angry, Thinking).
2.  **Runtime Engine (`RuntimeContext.tsx`):** Acts as the central nervous system, dispatching state changes to the UI and the 3D Canvas simultaneously.
3.  **TTS Pre-processing (`tts.ts`):** The input text is fed into a regex chunker, breaking it down into sentences.
4.  **WASM Inference:** The Piper model calculates the phonemes and generates PCM audio buffers for the first sentence.
5.  **Gapless Playback:** The audio is injected into the browser's hardware audio thread. The exact millisecond the audio hits the speakers, an `onStart` event is fired.
6.  **Lip-Syncing:** The `AvatarRig` catches the event and triggers a random viseme loop (`Aa`, `Ih`, `Ou`, `Ee`, `Oh`) every 150ms to simulate talking until the audio stream completes.

---

## 🛠️ Setup & Installation

### 1. Prerequisites
You need Node.js (v18+) and npm installed.

### 2. Install Dependencies
```bash
npm install
```

### 3. Add Your Avatar Model
1. Obtain a `.vrm` file (you can create one for free using VRoid Studio).
2. Place the file in the `public/` directory (e.g., `public/avatar.vrm`).
3. Create a `.env.local` file in the root directory and point it to your model:
```env
NEXT_PUBLIC_VRM_URL=/avatar.vrm
```

### 4. Run the Development Server
**Important:** Because this project uses heavy WebAssembly ML libraries that conflict with Next.js Turbopack, you must force Next.js to use standard Webpack:
```bash
npm run dev
# (The package.json is pre-configured to run `next dev --webpack`)
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## ⚠️ Known Limitations & Production Scaling

This repository is designed for **Validation and Prototyping**. If taking this to production, consider the following architectural shifts:

1.  **Client-Side Compute Limits:** Running neural networks in the browser drains battery and bottlenecks low-end mobile devices. Production systems should offload TTS generation to a **GPU Backend Server** and stream the audio back via WebSockets.
2.  **Voice Fidelity:** Piper is optimized for extreme speed and low footprint (~15MB). For natural, emotional, breathing voices, a larger model like Kokoro (82M) or a commercial API (ElevenLabs) should be used on the backend.
3.  **Lip-Sync Accuracy:** The current lip-syncing is a simulated randomizer. True high-fidelity lip-sync requires the TTS engine to output exact Phoneme timestamps alongside the audio to perfectly map mouth shapes to syllables.
