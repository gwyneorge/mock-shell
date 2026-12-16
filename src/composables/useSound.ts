import { ref, watch } from 'vue'
import type { SoundApi } from '../types/terminal'
import { readStored, writeStored } from '../lib/storage'

const STORAGE_KEY = 'terminus.muted'

const muted = ref<boolean>(readStored(STORAGE_KEY) === '1')
let ctx: AudioContext | null = null
let unlocked = false

watch(muted, (value) => {
  writeStored(STORAGE_KEY, value ? '1' : '0')
})

function unlock(): void {
  unlocked = true
  if (ctx && ctx.state === 'suspended') void ctx.resume()
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlock, { once: true, passive: true })
  window.addEventListener('keydown', unlock, { once: true, passive: true })
}

export function useSound(): SoundApi {
  function tone(
    freq: number,
    dur = 0.05,
    type: OscillatorType = 'square',
    vol = 0.03,
    when = 0
  ): void {
    if (!unlocked || muted.value) return
    try {
      const Ctx =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (!Ctx) return
      ctx ||= new Ctx()
      if (ctx.state === 'suspended') void ctx.resume()
      const start = ctx.currentTime + when
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freq, start)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.008)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur)
      osc.connect(gain).connect(ctx.destination)
      osc.start(start)
      osc.stop(start + dur + 0.02)
    } catch {
      /* sound is a luxury */
    }
  }

  function chord(freqs: number[], gap = 0.08): void {
    freqs.forEach((freq, index) =>
      tone(freq, 0.09, 'square', 0.028, index * gap)
    )
  }

  function toggle(): void {
    muted.value = !muted.value
    if (!muted.value) tone(880, 0.06, 'sine', 0.03)
  }

  return { muted, toggle, tone, chord }
}
