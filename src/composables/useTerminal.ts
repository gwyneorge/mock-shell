import { computed, ref, toValue, type MaybeRefOrGetter } from 'vue'
import { useTheme } from './useTheme'
import { useSound } from './useSound'
import { useMediaQuery } from './useMediaQuery'
import { createCommands } from './terminalCommands'
import type { LineType, Span, TerminalLine } from '../types/terminal'

// #region banner
const WIDE_BANNER = [
  '████████╗ ██║     ██║ ██╗   ██╗ ███╗   ██╗ ███████╗  ██████╗  ██████╗  ████████╗ ███████╗',
  '██╔═════╝ ██║ ██╗ ██║  ██╗ ██╔╝ ████╗  ██║ ██╔════╝ ██╔═══██╗ ██╔══██╗ ██╔═════╝ ██╔════╝',
  '██║   ╔═╗ ██╚████╗██║   ████╔╝  ██╔██╗ ██║ █████╗   ██║   ██║ ██████╔╝ ██║   ╔═╗ █████╗  ',
  '██╚═══██║ ████╝ ████║    ██╔╝   ██║╚██╗██║ ██╔══╝   ██╚═══██╝ ██╔══██╗ ██╚═══██║ ██╔══╝  ',
  '████████║ ███╝   ███║    ██║    ██║ ╚████║ ███████╗  ██████║  ██║  ██║ ████████║ ███████╗',
  '╚═══════╝ ╚═╝    ╚══╝    ╚═╝    ╚═╝  ╚═══╝ ╚══════╝  ╚═════╝  ╚═╝  ╚═╝ ╚═══════╝ ╚══════╝',
].join('\n')

const COMPACT_BANNER = [
  '╔═══════════════════════╗',
  '║   G W Y N E O R G E   ║',
  '╚═══════════════════════╝',
].join('\n')

// #endergion
export interface Completion {
  input: string
  matches: string[]
}

export interface UseTerminalOptions {
  user?: MaybeRefOrGetter<string | undefined>
  fullName?: MaybeRefOrGetter<string | undefined>
  wideBanner?: string
  compactBanner?: string
  crt?: boolean
}

export function useTerminal(options: UseTerminalOptions = {}) {
  const { theme, themes, themeLabel, setTheme, cycleTheme } = useTheme()
  const sound = useSound()
  const { wide } = useMediaQuery()

  const wideBannerText = options.wideBanner ?? WIDE_BANNER
  const compactBannerText = options.compactBanner ?? COMPACT_BANNER

  function wideEnough(): boolean {
    return wide.value
  }

  const user = computed(() =>
    String(toValue(options.user) || 'guest').toLowerCase()
  )
  const fullName = computed(
    () => String(toValue(options.fullName) || user.value || 'guest')
  )

  const lines = ref<TerminalLine[]>([])
  const history = ref<string[]>([])
  const matrix = ref<boolean>(false)
  const confetti = ref<number>(0)
  const powered = ref<boolean>(true)
  const crtOn = ref<boolean>(options.crt ?? true)
  const reboot = ref<number>(0)
  const sessionStart = Date.now()

  let lineId = 0
  let historyCursor = 0

  function push(line: Omit<TerminalLine, 'id'>): Omit<TerminalLine, 'id'> {
    lines.value.push({ id: ++lineId, ...line })
    return line
  }

  function print(text = '', type: LineType = 'text'): void {
    push({ type, text })
  }

  function printSpans(spans: Span[]): void {
    push({ type: 'text', spans })
  }

  function clear(): void {
    lines.value = []
  }

  function welcome(): void {
    print(wideEnough() ? wideBannerText : compactBannerText, 'ascii')
    print('')
    printSpans([
      { text: 'welcome back, ', cls: 'dim' },
      { text: fullName.value, cls: 'accent' },
      { text: '.', cls: 'dim' },
    ])
    printSpans([
      { text: 'last login  ', cls: 'dim' },
      { text: new Date().toLocaleString(), cls: 'text' },
    ])
    printSpans([
      { text: 'theme       ', cls: 'dim' },
      { text: themeLabel.value, cls: 'accent-2' },
      { text: '   ·   shell vue-sh 3.5', cls: 'faint' },
    ])
    print('')
    printSpans([
      { text: 'type ', cls: 'dim' },
      { text: 'help', cls: 'key' },
      { text: ' for the command list   ·   ', cls: 'dim' },
      { text: 'theme', cls: 'key' },
      { text: ' changes the light   ·   ', cls: 'dim' },
      { text: 'neofetch', cls: 'key' },
      { text: ' says hello', cls: 'dim' },
    ])
    printSpans([
      { text: 'palette     ', cls: 'dim' },
      { text: '■ ', cls: 'accent' },
      { text: '■ ', cls: 'accent-2' },
      { text: '■ ', cls: 'warn' },
      { text: '■ ', cls: 'danger' },
      { text: '■', cls: 'text' },
    ])
    print('')
  }

  function startMatrix(): void {
    matrix.value = true
  }

  function burstConfetti(): void {
    confetti.value += 1
  }

  function toggleCrt(): void {
    crtOn.value = !crtOn.value
  }

  async function requestFullscreen(): Promise<void> {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      /* fullscreen is optional */
    }
  }

  function requestPower(): void {
    powered.value = false
  }

  function requestReboot(): void {
    reboot.value += 1
  }

  function resetSession(): void {
    lines.value = []
    historyCursor = history.value.length
    welcome()
  }

  function powerOn(): void {
    powered.value = true
    resetSession()
  }

  function konami(): void {
    cycleTheme()
    burstConfetti()
    printSpans([
      { text: '★ KONAMI CODE ★', cls: 'warn' },
      { text: '  30 lives granted.', cls: 'dim' },
    ])
    sound.chord([523.25, 659.25, 783.99, 1046.5])
  }

  // #region commands
  const commands = createCommands({
    user,
    fullName,
    sessionStart,
    print,
    printSpans,
    banner: () => {
      print(wideEnough() ? wideBannerText : compactBannerText, 'ascii')
      print('')
    },
    clear,
    theme,
    themes,
    themeLabel,
    setTheme,
    cycleTheme,
    sound,
    startMatrix,
    burstConfetti,
    konami,
    requestPower,
    requestReboot,
    requestFullscreen,
    crtOn,
    toggleCrt,
    lineCount: () => lines.value.length,
  })

  function complete(value: string | null | undefined): Completion {
    const text = String(value || '')
    if (!text || /\s/.test(text)) return { input: text, matches: [] }

    const names = Object.keys(commands).filter(
      (name) => !commands[name].hidden && !commands[name].alias
    )
    const matches = names.filter((name) => name.startsWith(text)).sort()

    if (!matches.length) return { input: text, matches: [] }
    if (matches.length === 1) return { input: matches[0] + ' ', matches: [] }

    let common = matches[0]
    for (const match of matches) {
      while (!match.startsWith(common)) common = common.slice(0, -1)
    }
    return {
      input: common.length > text.length ? common : text,
      matches,
    }
  }

  function showMatches(matches: string[]): void {
    for (let index = 0; index < matches.length; index += 4) {
      printSpans(
        matches.slice(index, index + 4).map((name) => ({
          text: name.padEnd(12),
          cls: 'dim',
        }))
      )
    }
  }

  function run(raw: string): void {
    const text = String(raw ?? '').trim()
    if (text) {
      history.value.push(text)
      if (history.value.length > 200) history.value.shift()
    }
    historyCursor = history.value.length
    push({ type: 'command', text, user: user.value, path: '~' })
    if (!text) return

    const [name, ...rest] = text.split(/\s+/)
    const command = commands[name.toLowerCase()]

    if (!command) {
      print(`command not found: ${name}`, 'error')
      print('type `help` for a list. or maybe `?`', 'dim')
      sound.tone(140, 0.07, 'square', 0.03)
      return
    }

    command.run({ args: rest, raw: text })
  }

  function recall(step: number): string | null {
    if (!history.value.length) return null
    historyCursor = Math.min(
      history.value.length,
      Math.max(0, historyCursor + step)
    )
    if (historyCursor === history.value.length) return ''
    return history.value[historyCursor]
  }

  resetSession()

  return {
    lines,
    history,
    user,
    fullName,
    matrix,
    confetti,
    powered,
    crtOn,
    reboot,
    theme,
    themeLabel,
    sound,
    clear,
    complete,
    showMatches,
    run,
    recall,
    resetSession,
    powerOn,
    toggleCrt,
    requestFullscreen,
    konami,
  }
}
