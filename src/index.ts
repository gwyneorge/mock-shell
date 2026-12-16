import './assets/terminal-theme.css'

export { default as TerminusShell } from './components/TerminalShell.vue'
export { default as TerminalShell } from './components/TerminalShell.vue'
export { default as BootOverlay } from './components/BootOverlay.vue'
export { default as ConfettiBurst } from './components/ConfettiBurst.vue'
export { default as MatrixRain } from './components/MatrixRain.vue'
export { default as PowerOverlay } from './components/PowerOverlay.vue'
export { default as TerminalLine } from './components/TerminalLine.vue'
export { default as TerminalOutput } from './components/TerminalOutput.vue'
export { default as TerminalPrompt } from './components/TerminalPrompt.vue'
export { default as TerminalStatusBar } from './components/TerminalStatusBar.vue'

export { useTerminal } from './composables/useTerminal'
export type { Completion, UseTerminalOptions } from './composables/useTerminal'
export { createCommands } from './composables/terminalCommands'
export { THEMES, useTheme } from './composables/useTheme'
export { useSound } from './composables/useSound'
export { useClock } from './composables/useClock'
export { useMediaQuery, MEDIA_QUERIES } from './composables/useMediaQuery'

export type {
  CommandContext,
  CommandDefinition,
  CommandRunArgs,
  Commands,
  LineType,
  SoundApi,
  Span,
  SpanClass,
  TerminalLine as TerminalLineModel,
  Theme,
} from './types/terminal'
