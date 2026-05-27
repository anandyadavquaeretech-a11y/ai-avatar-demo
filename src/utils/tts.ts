// Global instances to prevent reloading WebAssembly on every click
let ttsSession: any = null;
let audioContext: AudioContext | null = null;
let isCancelled = false;

/**
 * Splits text into sentences for manual chunked generation.
 */
function splitIntoSentences(text: string): string[] {
  // Split by punctuation, keeping the punctuation attached to the sentence
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  return sentences.map((s) => s.trim()).filter((s) => s.length > 0);
}

/**
 * Preloads the Piper WebAssembly model and warms up the AudioContext.
 */
export const preloadPiper = async () => {
  if (typeof window === 'undefined' || ttsSession) return;
  
  try {
    console.log("Pre-loading Piper TTS WebAssembly Engine...");
    const { TtsSession } = await import('@realtimex/piper-tts-web');
    const voiceId = process.env.NEXT_PUBLIC_PIPER_VOICE || "en_US-amy-medium";
    ttsSession = await TtsSession.create({ voiceId });
    
    // Warm up the audio context so the hardware thread is ready
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!audioContext) {
      audioContext = new AudioContextClass();
    }
    
    console.log("Piper TTS Pre-loaded successfully!");
  } catch (err) {
    console.error("Failed to preload Piper TTS:", err);
  }
};

export const speakText = async (
  text: string, 
  emotion: string, // Kept for API compatibility, though Piper uses one voice
  onStart: () => void, 
  onEnd: () => void, 
  onBoundary: (charIndex: number) => void
) => {
  if (typeof window === 'undefined') {
    onEnd();
    return;
  }

  isCancelled = true;
  
  // We no longer close the audioContext here to keep it warm!
  
  // A tiny pause to allow any previous isCancelled flags to settle in the async loop
  await new Promise(r => setTimeout(r, 10)); 
  isCancelled = false;

  try {
    if (!ttsSession) {
      console.log("Initializing Piper TTS (Was not pre-loaded)...");
      const { TtsSession } = await import('@realtimex/piper-tts-web');
      const voiceId = process.env.NEXT_PUBLIC_PIPER_VOICE || "en_US-amy-medium";
      ttsSession = await TtsSession.create({ voiceId });
    }

    if (!audioContext) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      audioContext = new AudioContextClass();
    }
    
    // If the browser suspended the audio context, resume it
    if (audioContext.state === 'suspended') {
        await audioContext.resume();
    }

    // Manual chunking strategy for gapless playback
    const chunks = splitIntoSentences(text);
    
    let nextStartTime = audioContext.currentTime;
    let isFirstChunk = true;
    let lastSourceNode: AudioBufferSourceNode | null = null;

    // Process and play chunks sequentially
    for (const chunkText of chunks) {
      if (isCancelled) break;

      console.log(`Piper generating chunk: "${chunkText}"`);

      // Piper returns an audio Blob (WAV format)
      const audioBlob = await ttsSession.predict(chunkText);
      
      if (isCancelled) break;

      // Decode WAV blob into an AudioBuffer for scheduling
      const arrayBuffer = await audioBlob.arrayBuffer();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);

      // Schedule gapless playback
      const startTime = Math.max(audioContext.currentTime + 0.05, nextStartTime);
      source.start(startTime);

      if (isFirstChunk) {
        // Trigger lip-sync exactly when the first chunk begins playing
        const delayMs = (startTime - audioContext.currentTime) * 1000;
        setTimeout(() => {
          if (!isCancelled) onStart();
        }, delayMs);
        isFirstChunk = false;
      }

      // Update start time for the next chunk
      nextStartTime = startTime + audioBuffer.duration;
      lastSourceNode = source;
    }

    if (isCancelled) return;

    // Attach end callback
    if (lastSourceNode) {
       lastSourceNode.onended = () => {
         if (!isCancelled) onEnd();
       };
    } else {
       onEnd();
    }

  } catch (error) {
    console.error("Piper TTS Stream Error:", error);
    if (!isCancelled) onEnd();
  }
};
