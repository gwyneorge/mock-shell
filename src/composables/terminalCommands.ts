import type { CommandContext, Commands } from '../types/terminal'

export function createCommands(ctx: CommandContext): Commands {
  const {
    user,
    fullName,
    sessionStart,
    print,
    printSpans,
    banner,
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
    lineCount,
  } = ctx

  const blank = (): void => print('')
  const fail = (message: string, hint?: string): void => {
    print(message, 'error')
    if (hint) print(hint, 'dim')
  }

  function uptime(): string {
    const seconds = Math.max(0, Math.floor((Date.now() - sessionStart) / 1000))
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    if (hours) return `${hours}h ${minutes % 60}m`
    if (minutes) return `${minutes}m ${seconds % 60}s`
    return `${seconds}s`
  }

  const commands: Commands = {
    help: {
      summary: 'list every command',
      usage: 'help [command]',
      run({ args }) {
        if (args[0]) {
          const target = commands[args[0].toLowerCase()]
          if (!target || target.hidden) {
            return fail(`help: no entry for '${args[0]}'`)
          }
          printSpans([{ text: target.usage, cls: 'accent' }])
          print(target.summary)
          if (target.aliases?.length) {
            printSpans([
              { text: 'aliases  ', cls: 'dim' },
              { text: target.aliases.join(', '), cls: 'text' },
            ])
          }
          return
        }

        printSpans([
          { text: 'terminus shell', cls: 'accent' },
          { text: '  — commands', cls: 'dim' },
        ])
        blank()
        const names = Object.keys(commands)
          .filter((name) => !commands[name].hidden && !commands[name].alias)
          .sort()
        for (const name of names) {
          printSpans([
            { text: name.padEnd(12), cls: 'accent' },
            { text: commands[name].summary, cls: 'text' },
          ])
        }
        blank()
        printSpans([
          { text: 'tab', cls: 'key' },
          { text: ' completes · ', cls: 'dim' },
          { text: 'ctrl+l', cls: 'key' },
          { text: ' clears · ', cls: 'dim' },
          { text: 'help <command>', cls: 'key' },
          { text: ' for details', cls: 'dim' },
        ])
      },
    },

    banner: {
      summary: 'print the wordmark again',
      usage: 'banner',
      run() {
        banner()
      },
    },

    about: {
      summary: 'what is this machine?',
      usage: 'about',
      run() {
        printSpans([
          { text: 'TERMINUS OS', cls: 'accent' },
          { text: '  1.985', cls: 'dim' },
        ])
        blank()
        print('A terminal that fills the whole screen and takes', 'text')
        print('itself just seriously enough.', 'text')
        blank()
        print('Built with Vue 3 single-file components, composables,', 'dim')
        print('scoped CSS, and one very persistent blue pixel.', 'dim')
        blank()
        printSpans([
          { text: 'hello, ', cls: 'dim' },
          { text: fullName.value, cls: 'accent' },
          { text: '.', cls: 'dim' },
        ])
      },
    },

    whoami: {
      summary: 'show the current user',
      usage: 'whoami',
      run() {
        printSpans([
          { text: fullName.value, cls: 'accent' },
          { text: `  (${user.value})`, cls: 'dim' },
        ])
        printSpans([
          { text: 'uid=1000(', cls: 'dim' },
          { text: user.value, cls: 'text' },
          { text: ') gid=1000(humans)', cls: 'dim' },
        ])
        printSpans([
          { text: 'shell   ', cls: 'dim' },
          { text: '/bin/vue', cls: 'text' },
        ])
      },
    },

    date: {
      summary: 'print the current time',
      usage: 'date',
      run() {
        const now = new Date()
        printSpans([
          {
            text: now.toLocaleTimeString(undefined, {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }),
            cls: 'accent',
          },
          {
            text:
              '  ·  ' +
              now.toLocaleDateString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              }),
            cls: 'dim',
          },
        ])
      },
    },

    echo: {
      summary: 'say something back',
      usage: 'echo <text>',
      run({ args }) {
        print(
          args.length ? args.join(' ') : '(silence)',
          args.length ? 'text' : 'dim'
        )
      },
    },

    theme: {
      summary: 'list or switch color themes',
      usage: 'theme [name|next]',
      run({ args }) {
        const arg = (args[0] || '').toLowerCase()
        if (!arg) {
          printSpans([{ text: 'themes', cls: 'accent' }])
          for (const item of themes) {
            const current = theme.value === item.id
            printSpans([
              {
                text: (current ? ' * ' : '   ') + item.id.padEnd(10),
                cls: current ? 'accent' : 'dim',
              },
              { text: item.label, cls: 'text' },
            ])
          }
          blank()
          print('usage: theme <name> · theme next', 'dim')
          return
        }
        if (arg === 'next') {
          const id = cycleTheme()
          print(`theme → ${id}`, 'success')
          sound.tone(740, 0.06, 'sine', 0.03)
          return
        }
        if (setTheme(arg)) {
          print(`theme → ${arg}`, 'success')
          sound.tone(740, 0.06, 'sine', 0.03)
        } else {
          fail(`theme: unknown theme '${arg}'`, 'try: theme')
        }
      },
    },

    crt: {
      summary: 'toggle the CRT scanlines',
      usage: 'crt [on|off]',
      run({ args }) {
        const arg = (args[0] || '').toLowerCase()
        if (arg === 'on' && !crtOn.value) toggleCrt()
        else if (arg === 'off' && crtOn.value) toggleCrt()
        else if (arg) return fail(`crt: expected 'on' or 'off'`)
        print(`crt ${crtOn.value ? 'on' : 'off'}`, 'success')
        sound.tone(520, 0.05, 'square', 0.025)
      },
    },

    fullscreen: {
      summary: 'enter fullscreen',
      usage: 'fullscreen',
      run() {
        void requestFullscreen()
        print('going fullscreen.', 'dim')
      },
    },

    neofetch: {
      summary: 'print system information',
      usage: 'neofetch',
      run() {
        const art = [
          '    .--------------.',
          '   / .------------. \\',
          '  | |  >_          | |',
          '  | |              | |',
          "  | '------------' |",
          '   \\______________/',
          '   [::::::::::::::]',
          '  /_/_/_/_/_/_/_/_/',
        ].join('\n')
        print(art, 'ascii')
        printSpans([
          { text: `${user.value}@terminus`, cls: 'accent' },
          { text: '  ·  ' + themeLabel.value, cls: 'dim' },
        ])
        print('────────────────────────', 'dim')
        const rows: Array<[string, string]> = [
          ['OS', 'Terminus OS 1.985'],
          ['Kernel', 'heart-6502'],
          ['Shell', 'vue-sh 3.5'],
          ['Theme', themeLabel.value],
          ['Uptime', uptime()],
          ['Lines', String(lineCount())],
          ['Resolution', `${window.innerWidth}×${window.innerHeight}`],
          ['Terminal', 'DOM + CSS'],
        ]
        for (const [key, value] of rows) {
          printSpans([
            { text: key.padEnd(12), cls: 'dim' },
            { text: value, cls: 'text' },
          ])
        }
      },
    },

    matrix: {
      summary: 'follow the white rabbit',
      usage: 'matrix',
      run() {
        startMatrix()
        print('wake up, neo...', 'success')
        print('the matrix has you.', 'success')
        print('click anywhere to wake up.', 'dim')
        sound.tone(220, 0.12, 'sawtooth', 0.025)
      },
    },

    coffee: {
      summary: 'brew something',
      usage: 'coffee',
      run() {
        print(
          [
            '       ( (',
            '        ) )',
            '     .--------.',
            '     |        |]',
            '     | ~~~~~~ |',
            "     '--------'",
          ].join('\n'),
          'ascii'
        )
        print('brewed. motivation restored.', 'success')
      },
    },

    surprise: {
      summary: '???',
      usage: 'surprise',
      run() {
        burstConfetti()
        printSpans([
          { text: '✧ ', cls: 'accent' },
          {
            text: 'you found the one the spec sheet never mentions.',
            cls: 'text',
          },
        ])
        blank()
        print('the machine is not the point.', 'dim')
        print('go make something weird today.', 'dim')
        sound.chord([523.25, 659.25, 783.99])
      },
    },

    sudo: {
      summary: 'run as administrator',
      usage: 'sudo <command>',
      run() {
        print('[sudo] password for visitor:', 'dim')
        setTimeout(() => {
          print('nice try. this machine has no root.', 'warn')
          sound.tone(150, 0.08, 'square', 0.03)
        }, 650)
      },
    },

    rm: {
      summary: 'remove files (allegedly)',
      usage: 'rm [-rf] <path>',
      run({ args }) {
        const joined = args.join(' ')
        if (joined.includes('-rf')) {
          print('there is nothing here to delete.', 'warn')
          print('the whole machine is made of CSS.', 'dim')
          return
        }
        if (!args.length) return fail('rm: what are we deleting?')
        print('read-only filesystem. your files are safe.', 'dim')
      },
    },

    clear: {
      summary: 'wipe the screen',
      usage: 'clear',
      run() {
        clear()
      },
    },

    power: {
      summary: 'shut the machine down',
      usage: 'power',
      aliases: ['exit', 'logout'],
      run() {
        print('logging out...', 'warn')
        sound.tone(320, 0.08, 'square', 0.03)
        setTimeout(requestPower, 500)
      },
    },

    reboot: {
      summary: 'restart the session',
      usage: 'reboot',
      run() {
        print('rebooting...', 'warn')
        sound.tone(440, 0.08, 'square', 0.03)
        setTimeout(requestReboot, 500)
      },
    },

    konami: {
      summary: 'cheat code',
      usage: 'konami',
      hidden: true,
      run() {
        konami()
      },
    },
  }

  commands.exit = { ...commands.power, alias: true }
  commands.logout = { ...commands.power, alias: true }
  commands['?'] = { ...commands.help, alias: true }
  commands.commands = { ...commands.help, alias: true }

  return commands
}
