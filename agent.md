# Agent Action Log

## Context
The user requested a realtime AI avatar framework that decouples LLM logic, TTS, and the 3D renderer. After creating an initial implementation plan that proposed a monorepo with separate Node.js services, the user provided feedback:
1. Provide the VRM URL as an environment variable in `.env`.
2. Use React for the entire runtime (frontend and backend context).
3. Skip the actual LLM/TTS integration for now and focus purely on a "working model" MVP in the browser that can speak, express emotions, and lip-sync via mocked logic.
4. Add `commands.txt`, `README.md`, and `agent.md` to document the setup and rationale.

## Actions Taken

1. **Initialized Next.js App (`npx create-next-app`)**:
   - **Why**: The user wanted to "use react", and Next.js provides the best out-of-the-box React framework with TypeScript and Tailwind CSS configured.
   
2. **Installed 3D Rendering Dependencies (`@react-three/fiber`, `three`, `@pixiv/three-vrm`)**:
   - **Why**: React Three Fiber is the standard for declarative 3D in React. `@pixiv/three-vrm` is the official library for loading and animating VRM avatar models in Three.js.

3. **Configured Environment Variables (`.env.local`)**:
   - **Why**: Per user request, the URL for the avatar model was extracted to an environment variable (`NEXT_PUBLIC_VRM_URL`). This prevents hardcoding and allows swapping models easily.

4. **Created `RuntimeContext.tsx`**:
   - **Why**: To honor the requirement of decoupling logic from the renderer, the "Runtime Engine" was built as a React Context. This context holds all the state (`emotion`, `viseme`, `isSpeaking`) and provides a mock `simulateSpeech` pipeline that fires rapid viseme changes simulating real TTS phoneme timing.

5. **Created `AvatarRig.tsx`**:
   - **Why**: This is the isolated `/frontend-renderer` component. It only subscribes to the `RuntimeContext` and maps the logical state (e.g., `viseme === 'aa'`) to the physical VRM blendshapes (`VRMExpressionPresetName.Aa`). It also autonomously handles idle animation (chest-up breathing) and blinking without blocking the main state logic.

6. **Created `ControlPanel.tsx`**:
   - **Why**: Since there is no actual LLM or TTS connected yet, a UI panel was necessary to trigger the emotions and simulate the streaming speech visually so the user can verify the lip-syncing and blending capabilities.

7. **Cleaned up `globals.css` and `page.tsx`**:
   - **Why**: Removed Next.js default boilerplate styles to ensure the 3D canvas takes up the full screen seamlessly.
