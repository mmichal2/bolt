import { useEffect, useMemo, useState } from 'react'
import type { BreathPhaseKind, BreathPreset } from '../types/wellbeing'

interface BreathPhase {
  kind: BreathPhaseKind
  duration: number
}

interface BreathClockState {
  phase: BreathPhase
  phaseLabel: string
  progress: number
  secondsRemaining: number
  scale: number
}

const PHASE_LABELS: Record<BreathPhaseKind, string> = {
  inhale: 'Wdech',
  holdIn: 'Pauza',
  exhale: 'Wydech',
  holdOut: 'Pauza',
}

function clampPositive(value: number, fallback: number): number {
  if (!Number.isFinite(value)) {
    return fallback
  }

  return Math.max(fallback, value)
}

function buildPhases(preset: BreathPreset): BreathPhase[] {
  const inhale = clampPositive(preset.inhale, 1)
  const exhale = clampPositive(preset.exhale, 1)
  const holdIn = Math.max(0, Number.isFinite(preset.holdIn) ? preset.holdIn : 0)
  const holdOut = Math.max(0, Number.isFinite(preset.holdOut) ? preset.holdOut : 0)

  const phases: BreathPhase[] = [{ kind: 'inhale', duration: inhale }]

  if (holdIn > 0) {
    phases.push({ kind: 'holdIn', duration: holdIn })
  }

  phases.push({ kind: 'exhale', duration: exhale })

  if (holdOut > 0) {
    phases.push({ kind: 'holdOut', duration: holdOut })
  }

  return phases
}

function getScale(kind: BreathPhaseKind, progress: number): number {
  if (kind === 'inhale') {
    return 0.9 + progress * 0.18
  }

  if (kind === 'exhale') {
    return 1.08 - progress * 0.18
  }

  if (kind === 'holdIn') {
    return 1.08
  }

  return 0.9
}

export function useBreathingClock(
  preset: BreathPreset,
  isActive: boolean,
  reduceMotion = false,
): BreathClockState {
  const phases = useMemo(
    () => buildPhases(preset),
    [preset.exhale, preset.holdIn, preset.holdOut, preset.inhale],
  )
  const [clockState, setClockState] = useState({ phaseIndex: 0, elapsed: 0 })

  useEffect(() => {
    setClockState({ phaseIndex: 0, elapsed: 0 })
  }, [preset.exhale, preset.holdIn, preset.holdOut, preset.inhale, isActive])

  useEffect(() => {
    if (!isActive) {
      return
    }

    let animationFrame = 0
    let lastTick = performance.now()

    const tick = (timestamp: number) => {
      const delta = (timestamp - lastTick) / 1000
      lastTick = timestamp

      setClockState((previous) => {
        let nextElapsed = previous.elapsed + delta
        let nextPhaseIndex = previous.phaseIndex

        while (nextElapsed >= phases[nextPhaseIndex].duration) {
          nextElapsed -= phases[nextPhaseIndex].duration
          nextPhaseIndex = (nextPhaseIndex + 1) % phases.length
        }

        return {
          phaseIndex: nextPhaseIndex,
          elapsed: nextElapsed,
        }
      })

      animationFrame = window.requestAnimationFrame(tick)
    }

    animationFrame = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(animationFrame)
    }
  }, [isActive, phases])

  const phase = phases[clockState.phaseIndex]
  const progress =
    phase.duration === 0 ? 1 : Math.min(clockState.elapsed / phase.duration, 1)
  const secondsRemaining = Math.max(1, Math.ceil(phase.duration - clockState.elapsed))

  return {
    phase,
    phaseLabel: PHASE_LABELS[phase.kind],
    progress,
    secondsRemaining,
    scale: reduceMotion ? 1 : getScale(phase.kind, progress),
  }
}
