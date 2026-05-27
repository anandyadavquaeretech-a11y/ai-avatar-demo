export type Emotion = 'neutral' | 'happy' | 'angry' | 'sad' | 'relaxed' | 'thinking';
export type Viseme = 'aa' | 'ih' | 'ou' | 'ee' | 'oh' | 'neutral';

export interface AvatarState {
  emotion: Emotion;
  viseme: Viseme;
  isSpeaking: boolean;
  isThinking: boolean;
}

export interface RuntimeEvent {
  type: 'emotion' | 'viseme' | 'speech_start' | 'speech_stop' | 'think_start' | 'think_stop';
  value?: string;
}
