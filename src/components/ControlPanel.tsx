"use client";

import React, { useState } from 'react';
import { useRuntime } from '../contexts/RuntimeContext';
import { Emotion, Viseme } from '../types/avatar';

export const ControlPanel: React.FC = () => {
  const { state, setEmotion, setViseme, simulateSpeech } = useRuntime();
  const [text, setText] = useState('');

  const emotions: Emotion[] = ['neutral', 'happy', 'angry', 'sad', 'relaxed', 'thinking'];
  const visemes: Viseme[] = ['aa', 'ih', 'ou', 'ee', 'oh', 'neutral'];

  return (
    <div className="absolute top-4 left-4 bg-gray-900/80 p-6 rounded-xl border border-gray-700 text-white shadow-2xl backdrop-blur-md w-80">
      <h2 className="text-xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
        Avatar Control
      </h2>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2 text-gray-300">Emotion</label>
        <div className="flex flex-wrap gap-2">
          {emotions.map((e) => (
            <button
              key={e}
              onClick={() => setEmotion(e)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                state.emotion === e 
                  ? 'bg-blue-600 text-white ring-2 ring-blue-400' 
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2 text-gray-300">Viseme (Lip Sync)</label>
        <div className="flex flex-wrap gap-2">
          {visemes.map((v) => (
            <button
              key={v}
              onClick={() => setViseme(v)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                state.viseme === v 
                  ? 'bg-purple-600 text-white ring-2 ring-purple-400' 
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2 text-gray-300">Simulate Speech</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type something..."
          className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none mb-3 resize-none h-20"
        />
        <button
          onClick={() => simulateSpeech(text || "Hello! This is a test of the realtime lip sync animation system.")}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white py-2 rounded-lg font-bold shadow-lg transition-all transform hover:scale-105"
        >
          Speak
        </button>
      </div>
      
      <div className="mt-4 pt-4 border-t border-gray-700">
        <div className="text-xs text-gray-500 flex justify-between">
          <span>Speaking: {state.isSpeaking ? 'Yes' : 'No'}</span>
          <span>Thinking: {state.isThinking ? 'Yes' : 'No'}</span>
        </div>
      </div>
    </div>
  );
};
