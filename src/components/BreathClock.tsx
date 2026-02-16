import type { BreathPreset } from '../types/wellbeing'
import { useBreathingClock } from '../hooks/useBreathingClock'

interface BreathClockProps {
  preset: BreathPreset
  isActive: boolean
  reduceMotion?: boolean
  compact?: boolean
}

export default function BreathClock({
  preset,
  isActive,
  reduceMotion = false,
  compact = false,
}: BreathClockProps) {
  const { phaseLabel, secondsRemaining, scale } = useBreathingClock(
    preset,
    isActive,
    reduceMotion,
  )

  return (
    <div className={`breath-clock ${compact ? 'breath-clock--compact' : ''}`}>
      <div className="breath-orb-shell" aria-live="polite">
        <div
          className="breath-orb"
          style={{ transform: `scale(${scale})` }}
          aria-hidden="true"
        />
        <div className="breath-clock-display">
          <div className="breath-clock-seconds">
            {String(secondsRemaining).padStart(2, '0')}
          </div>
          <div className="breath-clock-phase">{phaseLabel}</div>
        </div>
      </div>
    </div>
  )
}
