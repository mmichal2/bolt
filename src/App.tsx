import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import BreathClock from './components/BreathClock'
import { NatureSoundEngine } from './audio/natureSoundEngine'
import {
  BUILT_IN_PRESETS,
  DEFAULT_PRESET,
  DEFAULT_SETTINGS,
  NATURE_SOUND_OPTIONS,
  STORAGE_KEYS,
} from './constants/wellbeing'
import type {
  AppScreen,
  AppSettings,
  BreathPreset,
  NatureSoundKey,
} from './types/wellbeing'

type SessionPlan =
  | { mode: 'timed'; startedAt: number; endsAt: number }
  | { mode: 'open'; startedAt: number }

type DraftPreset = {
  name: string
  inhale: number
  holdIn: number
  exhale: number
  holdOut: number
  sessionMinutes: number
}

const COMPLETION_LINES = ['Dziękuję.', 'Wystarczy.']

function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback
  }

  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) {
      return fallback
    }
    return JSON.parse(raw) as T
  } catch (error) {
    void error
    return fallback
  }
}

function writeJsonStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    void error
  }
}

function isNatureSoundKey(value: string): value is NatureSoundKey {
  return NATURE_SOUND_OPTIONS.some((option) => option.key === value)
}

function sanitizeSettings(value: unknown): AppSettings {
  if (!value || typeof value !== 'object') {
    return DEFAULT_SETTINGS
  }

  const parsed = value as Partial<AppSettings>
  const volume = Number.isFinite(parsed.soundVolume)
    ? Math.min(1, Math.max(0, parsed.soundVolume ?? DEFAULT_SETTINGS.soundVolume))
    : DEFAULT_SETTINGS.soundVolume

  const sound =
    typeof parsed.selectedSound === 'string' && isNatureSoundKey(parsed.selectedSound)
      ? parsed.selectedSound
      : DEFAULT_SETTINGS.selectedSound

  const appearance =
    parsed.appearance === 'light' ||
    parsed.appearance === 'dark' ||
    parsed.appearance === 'night'
      ? parsed.appearance
      : DEFAULT_SETTINGS.appearance

  return {
    defaultPresetId:
      typeof parsed.defaultPresetId === 'string'
        ? parsed.defaultPresetId
        : DEFAULT_SETTINGS.defaultPresetId,
    selectedSound: sound,
    soundVolume: volume,
    appearance,
    deepNight:
      typeof parsed.deepNight === 'boolean'
        ? parsed.deepNight
        : DEFAULT_SETTINGS.deepNight,
    reduceMotion:
      typeof parsed.reduceMotion === 'boolean'
        ? parsed.reduceMotion
        : DEFAULT_SETTINGS.reduceMotion,
    remindersEnabled:
      typeof parsed.remindersEnabled === 'boolean'
        ? parsed.remindersEnabled
        : DEFAULT_SETTINGS.remindersEnabled,
  }
}

function clampWhole(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)))
}

function sanitizePresets(value: unknown): BreathPreset[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .filter((entry): entry is BreathPreset => {
      if (!entry || typeof entry !== 'object') {
        return false
      }

      const preset = entry as Partial<BreathPreset>
      return (
        typeof preset.id === 'string' &&
        typeof preset.name === 'string' &&
        Number.isFinite(preset.inhale) &&
        Number.isFinite(preset.holdIn) &&
        Number.isFinite(preset.exhale) &&
        Number.isFinite(preset.holdOut) &&
        Number.isFinite(preset.sessionMinutes)
      )
    })
    .map((preset) => ({
      id: preset.id,
      name: preset.name,
      inhale: clampWhole(preset.inhale, 1, 20),
      holdIn: clampWhole(preset.holdIn, 0, 20),
      exhale: clampWhole(preset.exhale, 1, 20),
      holdOut: clampWhole(preset.holdOut, 0, 20),
      sessionMinutes: clampWhole(preset.sessionMinutes, 1, 60),
    }))
}

function loadSettings(): AppSettings {
  return sanitizeSettings(
    readJsonStorage<unknown>(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
  )
}

function loadCustomPresets(): BreathPreset[] {
  return sanitizePresets(readJsonStorage<unknown>(STORAGE_KEYS.customPresets, []))
}

function getCalmCompletionLine(): string {
  return COMPLETION_LINES[Math.floor(Math.random() * COMPLETION_LINES.length)]
}

function WelcomeScreen({
  deepNight,
  reduceMotion,
  onEnter,
}: {
  deepNight: boolean
  reduceMotion: boolean
  onEnter: () => void
}) {
  const [isLightBreathing, setIsLightBreathing] = useState(
    !deepNight || reduceMotion,
  )

  useEffect(() => {
    if (!deepNight || reduceMotion) {
      setIsLightBreathing(true)
      return
    }

    setIsLightBreathing(false)
    const timeoutId = window.setTimeout(() => setIsLightBreathing(true), 2400)
    return () => window.clearTimeout(timeoutId)
  }, [deepNight, reduceMotion])

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onEnter()
    }
  }

  return (
    <div
      className="screen screen--welcome"
      onPointerDown={onEnter}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label="Przejdź dalej"
    >
      <div className="welcome-gradient" />
      <div
        className={`welcome-light ${
          isLightBreathing ? 'welcome-light--active' : ''
        }`}
      />
    </div>
  )
}

function ScreenHeader({ title }: { title: string }) {
  return (
    <header className="screen-header" aria-hidden="true">
      <div className="screen-header__line" />
      <span>{title}</span>
      <div className="screen-header__line" />
    </header>
  )
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings())
  const [customPresets, setCustomPresets] = useState<BreathPreset[]>(() =>
    loadCustomPresets(),
  )
  const [screen, setScreen] = useState<AppScreen>('welcome')
  const [selectedPresetId, setSelectedPresetId] = useState(settings.defaultPresetId)
  const [sessionPreset, setSessionPreset] = useState<BreathPreset>(DEFAULT_PRESET)
  const [completionLine, setCompletionLine] = useState('Dziękuję.')
  const [completionMinutes, setCompletionMinutes] = useState<number | null>(null)
  const [hasInteracted, setHasInteracted] = useState(false)
  const [draftPreset, setDraftPreset] = useState<DraftPreset>({
    name: '',
    inhale: 4,
    holdIn: 0,
    exhale: 6,
    holdOut: 0,
    sessionMinutes: 3,
  })
  const [draftSavedMessage, setDraftSavedMessage] = useState('')

  const sessionPlanRef = useRef<SessionPlan | null>(null)
  const screenRef = useRef<AppScreen>(screen)
  const soundEngineRef = useRef<NatureSoundEngine | null>(null)

  const allPresets = useMemo(
    () => [...BUILT_IN_PRESETS, ...customPresets],
    [customPresets],
  )

  const selectedPreset = useMemo(
    () =>
      allPresets.find((preset) => preset.id === selectedPresetId) ?? DEFAULT_PRESET,
    [allPresets, selectedPresetId],
  )

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((previous) => ({ ...previous, ...patch }))
  }, [])

  const ensureAudioReady = useCallback(() => {
    setHasInteracted(true)
  }, [])

  const stopSession = useCallback((reason: 'completed' | 'interrupted' | 'sleep') => {
    const activePlan = sessionPlanRef.current
    sessionPlanRef.current = null

    if (!activePlan) {
      setScreen('home')
      return
    }

    const elapsedMinutes = Math.max(
      1,
      Math.round((Date.now() - activePlan.startedAt) / 60000),
    )

    if (reason === 'completed') {
      setCompletionLine(getCalmCompletionLine())
    } else {
      setCompletionLine('Wystarczy.')
    }
    setCompletionMinutes(elapsedMinutes)

    soundEngineRef.current?.stop()
    setScreen('completion')
  }, [])

  const startSession = useCallback(
    (mode: 'timed' | 'open' = 'timed') => {
      ensureAudioReady()
      setSessionPreset(selectedPreset)

      const startedAt = Date.now()
      sessionPlanRef.current =
        mode === 'timed'
          ? {
              mode: 'timed',
              startedAt,
              endsAt: startedAt + selectedPreset.sessionMinutes * 60 * 1000,
            }
          : { mode: 'open', startedAt }

      setScreen('session')
    },
    [ensureAudioReady, selectedPreset],
  )

  useEffect(() => {
    screenRef.current = screen
  }, [screen])

  useEffect(() => {
    if (allPresets.some((preset) => preset.id === selectedPresetId)) {
      return
    }

    const fallbackId = allPresets.some(
      (preset) => preset.id === settings.defaultPresetId,
    )
      ? settings.defaultPresetId
      : DEFAULT_PRESET.id
    setSelectedPresetId(fallbackId)
  }, [allPresets, selectedPresetId, settings.defaultPresetId])

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.settings, settings)
  }, [settings])

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.customPresets, customPresets)
  }, [customPresets])

  useEffect(() => {
    const engine = new NatureSoundEngine()
    soundEngineRef.current = engine

    return () => {
      engine.dispose()
      soundEngineRef.current = null
    }
  }, [])

  useEffect(() => {
    soundEngineRef.current?.setVolume(settings.soundVolume)
  }, [settings.soundVolume])

  useEffect(() => {
    if (!hasInteracted) {
      return
    }

    const engine = soundEngineRef.current
    if (!engine) {
      return
    }

    void engine.setSound(settings.selectedSound).catch((error) => {
      void error
    })
  }, [hasInteracted, settings.selectedSound])

  useEffect(() => {
    if (screen === 'welcome' || screen === 'home') {
      return
    }

    window.history.pushState({ wellbeing: true, screen }, '')
  }, [screen])

  useEffect(() => {
    const onPopState = () => {
      if (screenRef.current === 'session') {
        stopSession('interrupted')
        return
      }

      if (
        screenRef.current === 'settings' ||
        screenRef.current === 'sounds' ||
        screenRef.current === 'completion'
      ) {
        setScreen('home')
      }
    }

    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [stopSession])

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && screenRef.current === 'session') {
        stopSession('sleep')
        return
      }

      if (document.visibilityState === 'visible' && screenRef.current !== 'welcome') {
        setScreen('home')
      }
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    return () =>
      document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [stopSession])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return
      }

      if (screenRef.current === 'session') {
        stopSession('interrupted')
        return
      }

      if (
        screenRef.current === 'settings' ||
        screenRef.current === 'sounds' ||
        screenRef.current === 'completion'
      ) {
        setScreen('home')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [stopSession])

  useEffect(() => {
    if (screen !== 'session') {
      return
    }

    const intervalId = window.setInterval(() => {
      const sessionPlan = sessionPlanRef.current
      if (!sessionPlan || sessionPlan.mode !== 'timed') {
        return
      }

      if (Date.now() >= sessionPlan.endsAt) {
        stopSession('completed')
      }
    }, 350)

    return () => window.clearInterval(intervalId)
  }, [screen, stopSession])

  const handleSaveDraftPreset = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const inhale = clampWhole(draftPreset.inhale, 1, 20)
    const holdIn = clampWhole(draftPreset.holdIn, 0, 20)
    const exhale = clampWhole(draftPreset.exhale, 1, 20)
    const holdOut = clampWhole(draftPreset.holdOut, 0, 20)
    const sessionMinutes = clampWhole(draftPreset.sessionMinutes, 1, 60)

    const name =
      draftPreset.name.trim().length > 0
        ? draftPreset.name.trim()
        : `Rytm ${inhale}-${exhale}`

    const preset: BreathPreset = {
      id: `custom-${Date.now()}`,
      name,
      inhale,
      holdIn,
      exhale,
      holdOut,
      sessionMinutes,
    }

    setCustomPresets((previous) => [preset, ...previous])
    setSelectedPresetId(preset.id)
    setDraftSavedMessage('Rytm zapisany.')
    window.setTimeout(() => setDraftSavedMessage(''), 2200)
  }

  const shellClassName = [
    'app-shell',
    `theme-${settings.appearance}`,
    settings.reduceMotion ? 'reduce-motion' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const showBottomNavigation =
    screen === 'home' || screen === 'sounds' || screen === 'settings'

  return (
    <div className={shellClassName}>
      {screen === 'welcome' ? (
        <WelcomeScreen
          deepNight={settings.deepNight}
          reduceMotion={settings.reduceMotion}
          onEnter={() => {
            ensureAudioReady()
            setScreen('home')
          }}
        />
      ) : null}

      {screen === 'home' ? (
        <main className="screen screen--base">
          <div className="screen-body">
            <div className="breath-zone">
              <BreathClock
                preset={selectedPreset}
                isActive
                reduceMotion={settings.reduceMotion}
              />
            </div>
            <p className="single-line">Możesz po prostu być.</p>
            <button
              type="button"
              className="primary-button"
              onClick={() => startSession('timed')}
            >
              Zacznij oddychać
            </button>

            <div className="preset-row" aria-label="Szybkie presety oddechu">
              {allPresets.slice(0, 8).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`chip ${
                    selectedPresetId === preset.id ? 'chip--active' : ''
                  }`}
                  onClick={() => setSelectedPresetId(preset.id)}
                >
                  {preset.name}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="ghost-button"
              onClick={() => setScreen('sounds')}
            >
              {NATURE_SOUND_OPTIONS.find(
                (option) => option.key === settings.selectedSound,
              )?.label ?? 'Cisza'}
            </button>
          </div>
        </main>
      ) : null}

      {screen === 'sounds' ? (
        <main className="screen screen--base">
          <div className="screen-body">
            <ScreenHeader title="Dźwięki natury" />
            <div className="sound-grid">
              {NATURE_SOUND_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className={`chip ${
                    settings.selectedSound === option.key ? 'chip--active' : ''
                  }`}
                  onClick={() => {
                    ensureAudioReady()
                    updateSettings({ selectedSound: option.key })
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <label className="range-field">
              <span>Głośność</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.soundVolume * 100)}
                onChange={(event) =>
                  updateSettings({
                    soundVolume: Number(event.target.value) / 100,
                  })
                }
              />
            </label>
            <button
              type="button"
              className="primary-button"
              onClick={() => setScreen('home')}
            >
              Wróć spokojnie
            </button>
          </div>
        </main>
      ) : null}

      {screen === 'settings' ? (
        <main className="screen screen--base">
          <div className="screen-body screen-body--settings">
            <ScreenHeader title="Ustawienia" />

            <section className="settings-section">
              <h2>Oddech</h2>
              <div className="preset-row">
                {allPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`chip ${
                      settings.defaultPresetId === preset.id ? 'chip--active' : ''
                    }`}
                    onClick={() => {
                      updateSettings({ defaultPresetId: preset.id })
                      setSelectedPresetId(preset.id)
                    }}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </section>

            <section className="settings-section">
              <h2>Nowy rytm</h2>
              <form className="preset-form" onSubmit={handleSaveDraftPreset}>
                <label>
                  Nazwa
                  <input
                    type="text"
                    value={draftPreset.name}
                    onChange={(event) =>
                      setDraftPreset((previous) => ({
                        ...previous,
                        name: event.target.value,
                      }))
                    }
                  />
                </label>
                <div className="preset-form__row">
                  <label>
                    Wdech
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={draftPreset.inhale}
                      onChange={(event) =>
                        setDraftPreset((previous) => ({
                          ...previous,
                          inhale: Number(event.target.value),
                        }))
                      }
                    />
                  </label>
                  <label>
                    Pauza
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={draftPreset.holdIn}
                      onChange={(event) =>
                        setDraftPreset((previous) => ({
                          ...previous,
                          holdIn: Number(event.target.value),
                        }))
                      }
                    />
                  </label>
                </div>
                <div className="preset-form__row">
                  <label>
                    Wydech
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={draftPreset.exhale}
                      onChange={(event) =>
                        setDraftPreset((previous) => ({
                          ...previous,
                          exhale: Number(event.target.value),
                        }))
                      }
                    />
                  </label>
                  <label>
                    Pauza
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={draftPreset.holdOut}
                      onChange={(event) =>
                        setDraftPreset((previous) => ({
                          ...previous,
                          holdOut: Number(event.target.value),
                        }))
                      }
                    />
                  </label>
                </div>
                <label>
                  Czas sesji (min)
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={draftPreset.sessionMinutes}
                    onChange={(event) =>
                      setDraftPreset((previous) => ({
                        ...previous,
                        sessionMinutes: Number(event.target.value),
                      }))
                    }
                  />
                </label>
                <button type="submit" className="ghost-button">
                  Zapisz rytm
                </button>
                {draftSavedMessage ? (
                  <p className="hint-text">{draftSavedMessage}</p>
                ) : null}
              </form>
            </section>

            <section className="settings-section">
              <h2>Wygląd</h2>
              <div className="preset-row">
                {[
                  { key: 'light', label: 'Jasny' },
                  { key: 'dark', label: 'Ciemny' },
                  { key: 'night', label: 'Nocny' },
                ].map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    className={`chip ${
                      settings.appearance === option.key ? 'chip--active' : ''
                    }`}
                    onClick={() =>
                      updateSettings({
                        appearance: option.key as AppSettings['appearance'],
                      })
                    }
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <label className="toggle-row">
                <span>Deep Night</span>
                <input
                  type="checkbox"
                  checked={settings.deepNight}
                  onChange={(event) =>
                    updateSettings({
                      deepNight: event.target.checked,
                    })
                  }
                />
              </label>
              <label className="toggle-row">
                <span>Mniej ruchu</span>
                <input
                  type="checkbox"
                  checked={settings.reduceMotion}
                  onChange={(event) =>
                    updateSettings({
                      reduceMotion: event.target.checked,
                    })
                  }
                />
              </label>
            </section>

            <section className="settings-section">
              <h2>Przypomnienia</h2>
              <label className="toggle-row">
                <span>Włącz przypomnienia</span>
                <input
                  type="checkbox"
                  checked={settings.remindersEnabled}
                  onChange={(event) =>
                    updateSettings({
                      remindersEnabled: event.target.checked,
                    })
                  }
                />
              </label>
              <p className="hint-text">Domyślnie przypomnienia są wyłączone.</p>
            </section>

            <section className="settings-section">
              <h2>O aplikacji</h2>
              <p className="hint-text">
                To przestrzeń spokojnego oddechu, ciszy i obecności.
              </p>
            </section>
          </div>
        </main>
      ) : null}

      {screen === 'session' ? (
        <main
          className="screen screen--session"
          onPointerDown={() => stopSession('interrupted')}
          role="button"
          tabIndex={0}
          aria-label="Powrót spokojnie"
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              stopSession('interrupted')
            }
          }}
        >
          <BreathClock
            preset={sessionPreset}
            isActive
            reduceMotion={settings.reduceMotion}
          />
        </main>
      ) : null}

      {screen === 'completion' ? (
        <main className="screen screen--completion">
          <div className="screen-body">
            <h1 className="completion-line">{completionLine}</h1>
            {completionMinutes ? (
              <p className="hint-text">{completionMinutes} minut obecności</p>
            ) : null}
            <button
              type="button"
              className="primary-button"
              onClick={() => setScreen('home')}
            >
              Wróć spokojnie
            </button>
            <button
              type="button"
              className="ghost-button"
              onClick={() => startSession('open')}
            >
              Zostań jeszcze chwilę
            </button>
          </div>
        </main>
      ) : null}

      {showBottomNavigation ? (
        <nav className="bottom-nav" aria-label="Nawigacja główna">
          <button
            type="button"
            className={`bottom-nav__button ${screen === 'home' ? 'is-active' : ''}`}
            onClick={() => setScreen('home')}
          >
            <span className="icon icon--breath" aria-hidden="true" />
            <span>Oddech</span>
          </button>
          <button
            type="button"
            className={`bottom-nav__button ${screen === 'sounds' ? 'is-active' : ''}`}
            onClick={() => setScreen('sounds')}
          >
            <span className="icon icon--sound" aria-hidden="true" />
            <span>Dźwięki</span>
          </button>
          <button
            type="button"
            className={`bottom-nav__button ${
              screen === 'settings' ? 'is-active' : ''
            }`}
            onClick={() => setScreen('settings')}
          >
            <span className="icon icon--settings" aria-hidden="true" />
            <span>Spokój</span>
          </button>
        </nav>
      ) : null}
    </div>
  )
}
