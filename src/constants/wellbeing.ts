import type { AppSettings, BreathPreset, NatureSoundKey } from '../types/wellbeing'

export const DEFAULT_PRESET: BreathPreset = {
  id: 'default-4-6',
  name: 'Domyslny 4-6',
  inhale: 4,
  holdIn: 0,
  exhale: 6,
  holdOut: 0,
  sessionMinutes: 3,
}

export const BUILT_IN_PRESETS: BreathPreset[] = [
  DEFAULT_PRESET,
  {
    id: 'gentle-4-2-6-2',
    name: 'Lagodny 4-2-6-2',
    inhale: 4,
    holdIn: 2,
    exhale: 6,
    holdOut: 2,
    sessionMinutes: 5,
  },
  {
    id: 'night-6-8',
    name: 'Nocny 6-8',
    inhale: 6,
    holdIn: 0,
    exhale: 8,
    holdOut: 0,
    sessionMinutes: 10,
  },
]

export const NATURE_SOUND_OPTIONS: { key: NatureSoundKey; label: string }[] = [
  { key: 'silence', label: 'Cisza' },
  { key: 'rain', label: 'Deszcz' },
  { key: 'waves', label: 'Fale' },
  { key: 'forest', label: 'Las' },
  { key: 'wind', label: 'Wiatr' },
  { key: 'fire', label: 'Ogień' },
]

export const DEFAULT_SETTINGS: AppSettings = {
  defaultPresetId: DEFAULT_PRESET.id,
  selectedSound: 'silence',
  soundVolume: 0.35,
  appearance: 'night',
  deepNight: true,
  reduceMotion: false,
  remindersEnabled: false,
}

export const STORAGE_KEYS = {
  settings: 'wellbeing.settings.v1',
  customPresets: 'wellbeing.custom-presets.v1',
}
