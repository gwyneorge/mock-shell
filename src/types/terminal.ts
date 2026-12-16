import type { ComputedRef, Ref } from 'vue'

/** A colour theme available in the shell. */
export interface Theme {
  id: string
  label: string
}

/** Tone of a rendered terminal line (also used as the CSS class suffix). */
export type LineType =
  | 'text'
  | 'command'
  | 'ascii'
  | 'error'
  | 'success'
  | 'warn'
  | 'dim'

/** CSS class applied to a single span inside a line. */
export type SpanClass =
  | 'dim'
  | 'accent'
  | 'accent-2'
  | 'text'
  | 'warn'
  | 'danger'
  | 'faint'
  | 'key'
  | 'success'

export interface Span {
  text: string
  cls?: SpanClass
}

export interface TerminalLine {
  id: number | string
  type: LineType
  text?: string
  spans?: Span[]
  user?: string
  path?: string
}

export interface CommandRunArgs {
  args: string[]
  raw: string
}

export interface CommandDefinition {
  summary: string
  usage: string
  aliases?: string[]
  hidden?: boolean
  /** Marks a command registered as an alias of another one. */
  alias?: boolean
  run: (args: CommandRunArgs) => void
}

export type Commands = Record<string, CommandDefinition>

export interface SoundApi {
  muted: Ref<boolean>
  toggle: () => void
  tone: (
    freq: number,
    dur?: number,
    type?: OscillatorType,
    vol?: number,
    when?: number
  ) => void
  chord: (freqs: number[], gap?: number) => void
}

/** Everything `createCommands` needs from the shell. */
export interface CommandContext {
  user: ComputedRef<string>
  fullName: ComputedRef<string>
  sessionStart: number
  print: (text?: string, type?: LineType) => void
  printSpans: (spans: Span[]) => void
  banner: () => void
  clear: () => void
  theme: Ref<string>
  themes: readonly Theme[]
  themeLabel: ComputedRef<string>
  setTheme: (id: string) => boolean
  cycleTheme: () => string
  sound: SoundApi
  startMatrix: () => void
  burstConfetti: () => void
  konami: () => void
  requestPower: () => void
  requestReboot: () => void
  requestFullscreen: () => void
  crtOn: Ref<boolean>
  toggleCrt: () => void
  lineCount: () => number
}
