"use client";

import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { AvatarState, Emotion, Viseme } from '../types/avatar';

// Suppress THREE.Clock deprecation warning caused by @react-three/fiber internal loop
if (typeof window !== 'undefined') {
  const originalWarn = console.warn;
  console.warn = (...args) => {
    if (typeof args[0] === 'string' && args[0].includes('THREE.Clock: This module has been deprecated')) {
      return;
    }
    originalWarn(...args);
  };
}

interface RuntimeContextValue {
  state: AvatarState;
  setEmotion: (emotion: Emotion) => void;
  setViseme: (viseme: Viseme) => void;
  startSpeaking: () => void;
  stopSpeaking: () => void;
  simulateSpeech: (text: string) => void;
}

const RuntimeContext = createContext<RuntimeContextValue | null>(null);

export const RuntimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AvatarState>({
    emotion: 'neutral',
    viseme: 'neutral',
    isSpeaking: false,
    isThinking: false,
  });

  // Pre-load the Piper model exactly once on mount to hide the initialization lag
  React.useEffect(() => {
    import('../utils/tts').then(({ preloadPiper }) => {
      preloadPiper();
    });
  }, []);

  const setEmotion = useCallback((emotion: Emotion) => {
    setState((s) => ({ ...s, emotion }));
  }, []);

  const setViseme = useCallback((viseme: Viseme) => {
    setState((s) => ({ ...s, viseme }));
  }, []);

  const startSpeaking = useCallback(() => {
    setState((s) => ({ ...s, isSpeaking: true, isThinking: false }));
  }, []);

  const stopSpeaking = useCallback(() => {
    setState((s) => ({ ...s, isSpeaking: false, viseme: 'neutral' }));
  }, []);

  // Simple mock of a speech pipeline: random visemes
  const simulationRef = useRef<NodeJS.Timeout | null>(null);
  
  const simulateSpeech = useCallback((text: string) => {
    if (simulationRef.current) clearInterval(simulationRef.current);
    
    // We capture the current emotion before state changes to thinking
    const currentEmotion = state.emotion;

    // Set thinking state briefly to simulate latency
    setState(s => ({ ...s, isThinking: true }));
    
    // Load TTS dynamically to avoid SSR issues with window
    import('../utils/tts').then(({ speakText }) => {
      speakText(
        text,
        currentEmotion, // Pass emotion for style steering
        () => {
          // onStart
          startSpeaking();
          const visemes: Viseme[] = ['aa', 'ih', 'ou', 'ee', 'oh'];
          
          simulationRef.current = setInterval(() => {
            // Random viseme while speaking to simulate lip movement
            const randomViseme = visemes[Math.floor(Math.random() * visemes.length)];
            setViseme(randomViseme);
          }, 150); // Change mouth every 150ms
        },
        () => {
          // onEnd
          if (simulationRef.current) clearInterval(simulationRef.current);
          stopSpeaking();
        },
        (charIndex) => {
          // onBoundary (could be used for more precise sync later)
        }
      );
    });
  }, [startSpeaking, stopSpeaking, setViseme]);

  return (
    <RuntimeContext.Provider value={{ state, setEmotion, setViseme, startSpeaking, stopSpeaking, simulateSpeech }}>
      {children}
    </RuntimeContext.Provider>
  );
};

export const useRuntime = () => {
  const context = useContext(RuntimeContext);
  if (!context) {
    throw new Error('useRuntime must be used within a RuntimeProvider');
  }
  return context;
};
