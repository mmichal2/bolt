import type { NatureSoundKey } from '../types/wellbeing'

type NoiseColor = 'white' | 'pink' | 'brown'

interface SoundLayer {
  output: GainNode
  stop: () => void
}

interface ActiveSound {
  key: NatureSoundKey
  layer: SoundLayer
  wrapper: GainNode
}

const FADE_IN_SECONDS = 1.4
const FADE_OUT_SECONDS = 1.2

function safeStop(node: AudioScheduledSourceNode): void {
  try {
    node.stop()
  } catch (error) {
    void error
  }
}

function safeDisconnect(node: AudioNode): void {
  try {
    node.disconnect()
  } catch (error) {
    void error
  }
}

export class NatureSoundEngine {
  private context: AudioContext | null = null
  private masterGain: GainNode | null = null
  private activeSound: ActiveSound | null = null
  private noiseCache = new Map<string, AudioBuffer>()

  private ensureContext(): AudioContext {
    if (!this.context) {
      this.context = new AudioContext()
    }

    return this.context
  }

  private ensureMasterGain(): GainNode {
    const context = this.ensureContext()

    if (!this.masterGain) {
      this.masterGain = context.createGain()
      this.masterGain.gain.value = 0.35
      this.masterGain.connect(context.destination)
    }

    return this.masterGain
  }

  private buildNoiseBuffer(color: NoiseColor, durationSeconds = 5): AudioBuffer {
    const context = this.ensureContext()
    const cacheKey = `${color}:${context.sampleRate}:${durationSeconds}`
    const cached = this.noiseCache.get(cacheKey)

    if (cached) {
      return cached
    }

    const frameCount = Math.floor(context.sampleRate * durationSeconds)
    const buffer = context.createBuffer(1, frameCount, context.sampleRate)
    const data = buffer.getChannelData(0)

    if (color === 'white') {
      for (let index = 0; index < frameCount; index += 1) {
        data[index] = Math.random() * 2 - 1
      }
    } else if (color === 'pink') {
      let b0 = 0
      let b1 = 0
      let b2 = 0
      let b3 = 0
      let b4 = 0
      let b5 = 0
      let b6 = 0

      for (let index = 0; index < frameCount; index += 1) {
        const white = Math.random() * 2 - 1
        b0 = 0.99886 * b0 + white * 0.0555179
        b1 = 0.99332 * b1 + white * 0.0750759
        b2 = 0.969 * b2 + white * 0.153852
        b3 = 0.8665 * b3 + white * 0.3104856
        b4 = 0.55 * b4 + white * 0.5329522
        b5 = -0.7616 * b5 - white * 0.016898
        const pink =
          b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362
        b6 = white * 0.115926
        data[index] = pink * 0.11
      }
    } else {
      let last = 0
      for (let index = 0; index < frameCount; index += 1) {
        const white = Math.random() * 2 - 1
        last = (last + 0.02 * white) / 1.02
        data[index] = last * 3.4
      }
    }

    this.noiseCache.set(cacheKey, buffer)
    return buffer
  }

  private createNoiseSource(
    color: NoiseColor,
    durationSeconds?: number,
    loop = true,
  ): AudioBufferSourceNode {
    const context = this.ensureContext()
    const source = context.createBufferSource()
    source.buffer = this.buildNoiseBuffer(color, durationSeconds)
    source.loop = loop
    return source
  }

  private createRainLayer(): SoundLayer {
    const context = this.ensureContext()
    const output = context.createGain()
    output.gain.value = 0.3

    const textureNoise = this.createNoiseSource('pink')
    const highPass = context.createBiquadFilter()
    highPass.type = 'highpass'
    highPass.frequency.value = 520
    const lowPass = context.createBiquadFilter()
    lowPass.type = 'lowpass'
    lowPass.frequency.value = 3800
    const toneGain = context.createGain()
    toneGain.gain.value = 0.45

    textureNoise.connect(highPass)
    highPass.connect(lowPass)
    lowPass.connect(toneGain)
    toneGain.connect(output)
    textureNoise.start()

    const drift = context.createOscillator()
    drift.type = 'sine'
    drift.frequency.value = 0.24
    const driftDepth = context.createGain()
    driftDepth.gain.value = 180
    drift.connect(driftDepth)
    driftDepth.connect(highPass.frequency)
    drift.start()

    let stopped = false
    let timeoutId = 0

    const scheduleDroplet = () => {
      if (stopped) {
        return
      }

      timeoutId = window.setTimeout(() => {
        if (stopped) {
          return
        }

        const burst = this.createNoiseSource('white', 0.12, false)
        const band = context.createBiquadFilter()
        band.type = 'bandpass'
        band.frequency.value = 1600 + Math.random() * 500
        band.Q.value = 2.8
        const envelope = context.createGain()
        envelope.gain.value = 0

        burst.connect(band)
        band.connect(envelope)
        envelope.connect(output)

        const now = context.currentTime
        envelope.gain.setValueAtTime(0, now)
        envelope.gain.linearRampToValueAtTime(0.09, now + 0.02)
        envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.11)

        burst.start(now)
        burst.stop(now + 0.12)

        burst.onended = () => {
          safeDisconnect(burst)
          safeDisconnect(band)
          safeDisconnect(envelope)
        }

        scheduleDroplet()
      }, 300 + Math.random() * 900)
    }

    scheduleDroplet()

    return {
      output,
      stop: () => {
        stopped = true
        window.clearTimeout(timeoutId)
        safeStop(textureNoise)
        safeStop(drift)
        safeDisconnect(textureNoise)
        safeDisconnect(highPass)
        safeDisconnect(lowPass)
        safeDisconnect(toneGain)
        safeDisconnect(output)
        safeDisconnect(driftDepth)
      },
    }
  }

  private createWavesLayer(): SoundLayer {
    const context = this.ensureContext()
    const output = context.createGain()
    output.gain.value = 0.28

    const bodyNoise = this.createNoiseSource('brown')
    const bodyFilter = context.createBiquadFilter()
    bodyFilter.type = 'lowpass'
    bodyFilter.frequency.value = 420
    const swell = context.createGain()
    swell.gain.value = 0.13
    const swellDepth = context.createGain()
    swellDepth.gain.value = 0.08
    const swellLfo = context.createOscillator()
    swellLfo.type = 'sine'
    swellLfo.frequency.value = 0.09

    const rumble = context.createOscillator()
    rumble.type = 'sine'
    rumble.frequency.value = 54
    const rumbleGain = context.createGain()
    rumbleGain.gain.value = 0.02

    bodyNoise.connect(bodyFilter)
    bodyFilter.connect(swell)
    swell.connect(output)
    swellLfo.connect(swellDepth)
    swellDepth.connect(swell.gain)
    rumble.connect(rumbleGain)
    rumbleGain.connect(output)

    bodyNoise.start()
    swellLfo.start()
    rumble.start()

    return {
      output,
      stop: () => {
        safeStop(bodyNoise)
        safeStop(swellLfo)
        safeStop(rumble)
        safeDisconnect(bodyNoise)
        safeDisconnect(bodyFilter)
        safeDisconnect(swell)
        safeDisconnect(output)
        safeDisconnect(swellDepth)
        safeDisconnect(rumbleGain)
      },
    }
  }

  private createForestLayer(): SoundLayer {
    const context = this.ensureContext()
    const output = context.createGain()
    output.gain.value = 0.26

    const leafNoise = this.createNoiseSource('pink')
    const leafFilter = context.createBiquadFilter()
    leafFilter.type = 'bandpass'
    leafFilter.frequency.value = 760
    leafFilter.Q.value = 0.65
    const leafGain = context.createGain()
    leafGain.gain.value = 0.12

    const trunkNoise = this.createNoiseSource('brown')
    const trunkFilter = context.createBiquadFilter()
    trunkFilter.type = 'lowpass'
    trunkFilter.frequency.value = 260
    const trunkGain = context.createGain()
    trunkGain.gain.value = 0.1

    const breeze = context.createOscillator()
    breeze.type = 'sine'
    breeze.frequency.value = 0.13
    const breezeDepth = context.createGain()
    breezeDepth.gain.value = 0.05

    leafNoise.connect(leafFilter)
    leafFilter.connect(leafGain)
    leafGain.connect(output)

    trunkNoise.connect(trunkFilter)
    trunkFilter.connect(trunkGain)
    trunkGain.connect(output)

    breeze.connect(breezeDepth)
    breezeDepth.connect(leafGain.gain)

    leafNoise.start()
    trunkNoise.start()
    breeze.start()

    return {
      output,
      stop: () => {
        safeStop(leafNoise)
        safeStop(trunkNoise)
        safeStop(breeze)
        safeDisconnect(leafNoise)
        safeDisconnect(leafFilter)
        safeDisconnect(leafGain)
        safeDisconnect(trunkNoise)
        safeDisconnect(trunkFilter)
        safeDisconnect(trunkGain)
        safeDisconnect(output)
        safeDisconnect(breezeDepth)
      },
    }
  }

  private createWindLayer(): SoundLayer {
    const context = this.ensureContext()
    const output = context.createGain()
    output.gain.value = 0.3

    const flowNoise = this.createNoiseSource('white')
    const band = context.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = 540
    band.Q.value = 0.55
    const lowPass = context.createBiquadFilter()
    lowPass.type = 'lowpass'
    lowPass.frequency.value = 1800
    const flowGain = context.createGain()
    flowGain.gain.value = 0.14

    const gustLfo = context.createOscillator()
    gustLfo.type = 'sine'
    gustLfo.frequency.value = 0.06
    const gustDepth = context.createGain()
    gustDepth.gain.value = 0.1

    flowNoise.connect(band)
    band.connect(lowPass)
    lowPass.connect(flowGain)
    flowGain.connect(output)

    gustLfo.connect(gustDepth)
    gustDepth.connect(flowGain.gain)

    flowNoise.start()
    gustLfo.start()

    return {
      output,
      stop: () => {
        safeStop(flowNoise)
        safeStop(gustLfo)
        safeDisconnect(flowNoise)
        safeDisconnect(band)
        safeDisconnect(lowPass)
        safeDisconnect(flowGain)
        safeDisconnect(output)
        safeDisconnect(gustDepth)
      },
    }
  }

  private createFireLayer(): SoundLayer {
    const context = this.ensureContext()
    const output = context.createGain()
    output.gain.value = 0.28

    const bedNoise = this.createNoiseSource('pink')
    const highPass = context.createBiquadFilter()
    highPass.type = 'highpass'
    highPass.frequency.value = 780
    const lowPass = context.createBiquadFilter()
    lowPass.type = 'lowpass'
    lowPass.frequency.value = 3400
    const bedGain = context.createGain()
    bedGain.gain.value = 0.1

    bedNoise.connect(highPass)
    highPass.connect(lowPass)
    lowPass.connect(bedGain)
    bedGain.connect(output)
    bedNoise.start()

    let stopped = false
    let timeoutId = 0

    const scheduleCrackle = () => {
      if (stopped) {
        return
      }

      timeoutId = window.setTimeout(() => {
        if (stopped) {
          return
        }

        const burst = this.createNoiseSource('white', 0.09, false)
        const band = context.createBiquadFilter()
        band.type = 'bandpass'
        band.frequency.value = 1200 + Math.random() * 600
        band.Q.value = 3.2
        const envelope = context.createGain()
        envelope.gain.value = 0

        burst.connect(band)
        band.connect(envelope)
        envelope.connect(output)

        const now = context.currentTime
        envelope.gain.setValueAtTime(0, now)
        envelope.gain.linearRampToValueAtTime(0.16, now + 0.015)
        envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.085)

        burst.start(now)
        burst.stop(now + 0.09)

        burst.onended = () => {
          safeDisconnect(burst)
          safeDisconnect(band)
          safeDisconnect(envelope)
        }

        scheduleCrackle()
      }, 220 + Math.random() * 640)
    }

    scheduleCrackle()

    return {
      output,
      stop: () => {
        stopped = true
        window.clearTimeout(timeoutId)
        safeStop(bedNoise)
        safeDisconnect(bedNoise)
        safeDisconnect(highPass)
        safeDisconnect(lowPass)
        safeDisconnect(bedGain)
        safeDisconnect(output)
      },
    }
  }

  private createLayer(key: NatureSoundKey): SoundLayer {
    if (key === 'rain') {
      return this.createRainLayer()
    }
    if (key === 'waves') {
      return this.createWavesLayer()
    }
    if (key === 'forest') {
      return this.createForestLayer()
    }
    if (key === 'wind') {
      return this.createWindLayer()
    }
    return this.createFireLayer()
  }

  private fadeOutAndDispose(sound: ActiveSound): void {
    const context = this.ensureContext()
    const now = context.currentTime
    sound.wrapper.gain.cancelScheduledValues(now)
    sound.wrapper.gain.setValueAtTime(sound.wrapper.gain.value, now)
    sound.wrapper.gain.linearRampToValueAtTime(0.0001, now + FADE_OUT_SECONDS)

    window.setTimeout(() => {
      sound.layer.stop()
      safeDisconnect(sound.wrapper)
    }, FADE_OUT_SECONDS * 1000 + 40)
  }

  async setSound(key: NatureSoundKey): Promise<void> {
    const context = this.ensureContext()
    this.ensureMasterGain()
    await context.resume()

    if (key === 'silence') {
      if (this.activeSound) {
        this.fadeOutAndDispose(this.activeSound)
        this.activeSound = null
      }
      return
    }

    if (this.activeSound?.key === key) {
      return
    }

    const nextLayer = this.createLayer(key)
    const wrapper = context.createGain()
    wrapper.gain.value = 0
    nextLayer.output.connect(wrapper)
    wrapper.connect(this.masterGain!)

    const now = context.currentTime
    wrapper.gain.setValueAtTime(0, now)
    wrapper.gain.linearRampToValueAtTime(1, now + FADE_IN_SECONDS)

    const previous = this.activeSound
    this.activeSound = { key, layer: nextLayer, wrapper }

    if (previous) {
      this.fadeOutAndDispose(previous)
    }
  }

  setVolume(level: number): void {
    const masterGain = this.ensureMasterGain()
    const context = this.ensureContext()
    const safeLevel = Math.max(0, Math.min(1, level))
    const now = context.currentTime

    masterGain.gain.cancelScheduledValues(now)
    masterGain.gain.setValueAtTime(masterGain.gain.value, now)
    masterGain.gain.linearRampToValueAtTime(safeLevel, now + 0.25)
  }

  stop(): void {
    if (!this.activeSound) {
      return
    }

    this.fadeOutAndDispose(this.activeSound)
    this.activeSound = null
  }

  dispose(): void {
    this.stop()

    if (this.masterGain) {
      safeDisconnect(this.masterGain)
      this.masterGain = null
    }

    if (this.context) {
      void this.context.close()
      this.context = null
    }
  }
}
