export type AppScreen =
  | 'welcome'
  | 'home'
  | 'sounds'
  | 'settings'
  | 'session'
  | 'completion';

export type BreathPhaseKind = 'inhale' | 'holdIn' | 'exhale' | 'holdOut';

export interface BreathPreset {
  id: string;
  name: string;
  inhale: number;
  holdIn: number;
  exhale: number;
  holdOut: number;
  sessionMinutes: number;
}

export type NatureSoundKey =
  | 'silence'
  | 'rain'
  | 'waves'
  | 'forest'
  | 'wind'
  | 'fire';

export type AppearanceMode = 'light' | 'dark' | 'night';

export interface AppSettings {
  defaultPresetId: string;
  selectedSound: NatureSoundKey;
  soundVolume: number;
  appearance: AppearanceMode;
  deepNight: boolean;
  reduceMotion: boolean;
  remindersEnabled: boolean;
}
