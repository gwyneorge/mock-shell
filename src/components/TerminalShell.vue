<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  useTemplateRef,
  watch,
} from 'vue'
import BootOverlay from './BootOverlay.vue'
import ConfettiBurst from './ConfettiBurst.vue'
import MatrixRain from './MatrixRain.vue'
import PowerOverlay from './PowerOverlay.vue'
import TerminalOutput from './TerminalOutput.vue'
import TerminalPrompt from './TerminalPrompt.vue'
import TerminalStatusBar from './TerminalStatusBar.vue'
import { useTerminal } from '../composables/useTerminal'

const props = withDefaults(
  defineProps<{
    user?: string
    fullName?: string
    showBoot?: boolean
    crt?: boolean
    wideBanner?: string
    compactBanner?: string
  }>(),
  {
    user: 'guest',
    fullName: 'guest',
    showBoot: true,
    crt: true,
  }
)

const {
  lines,
  user,
  matrix,
  confetti,
  powered,
  crtOn,
  reboot,
  theme,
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
} = useTerminal({
  user: () => props.user,
  fullName: () => props.fullName,
  crt: props.crt,
  wideBanner: props.wideBanner,
  compactBanner: props.compactBanner,
})

const prompt = useTemplateRef<InstanceType<typeof TerminalPrompt>>('prompt')
const input = ref<string>('')
const booting = ref(props.showBoot)
const waking = ref(false)
const pendingReset = ref(false)

let wakeTimer: ReturnType<typeof setTimeout> | undefined
let suppressUntil = 0

const themeClass = computed(() => `theme-${theme.value}`)
const status = computed(() => {
  if (booting.value) return 'booting'
  if (!powered.value) return 'offline'
  if (matrix.value) return 'matrix'
  return 'ready'
})

function focusPrompt() {
  if (booting.value || !powered.value) return
  if (window.getSelection()?.toString()) return
  prompt.value?.focus()
}

async function finishBoot() {
  suppressUntil = Date.now() + 160
  booting.value = false
  waking.value = true
  if (pendingReset.value) {
    pendingReset.value = false
    resetSession()
  }
  await nextTick()
  focusPrompt()
  clearTimeout(wakeTimer)
  wakeTimer = setTimeout(() => {
    waking.value = false
  }, 900)
}

function handlePowerOn() {
  powerOn()
  pendingReset.value = false
  booting.value = true
}

function onSubmit(value: string): void {
  run(value)
  input.value = ''
  focusPrompt()
}

function onTab(value: string): void {
  const result = complete(value)
  input.value = result.input
  if (result.matches.length) {
    showMatches(result.matches)
  } else if (result.input === value) {
    sound.tone(180, 0.05, 'square', 0.02)
  }
  focusPrompt()
}

function onHistory(step: number): void {
  const next = recall(step)
  if (next !== null) input.value = next
  focusPrompt()
}

function onCancel(): void {
  if (input.value) {
    lines.value.push({ id: `cancel-${Date.now()}`, type: 'text', spans: [{ text: '^C', cls: 'danger' }] })
    sound.tone(220, 0.06, 'square', 0.02)
  }
  input.value = ''
  focusPrompt()
}

function endMatrix() {
  suppressUntil = Date.now() + 160
  matrix.value = false
  focusPrompt()
}

function endConfetti() {
  confetti.value = 0
}

watch(reboot, () => {
  pendingReset.value = true
  booting.value = true
})

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
]

let konamiIndex = 0

function trackKonami(event: KeyboardEvent): void {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
  if (key === KONAMI[konamiIndex]) {
    event.preventDefault()
    konamiIndex += 1
    if (konamiIndex === KONAMI.length) {
      konamiIndex = 0
      konami()
    }
    return
  }
  konamiIndex = key === KONAMI[0] ? 1 : 0
}

function onWindowKeydown(event: KeyboardEvent): void {
  trackKonami(event)

  if (booting.value || !powered.value || matrix.value) return
  if (Date.now() < suppressUntil) return

  const target = event.target as HTMLElement | null
  const editing =
    target?.tagName === 'INPUT' ||
    target?.tagName === 'TEXTAREA' ||
    target?.tagName === 'SELECT' ||
    target?.isContentEditable
  if (editing) return
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (event.key.length !== 1) return
  // Let the IME own the keystroke while a composition is in progress.
  if (event.isComposing || event.keyCode === 229) return

  event.preventDefault()
  input.value += event.key
  focusPrompt()
}

onMounted(() => {
  window.addEventListener('keydown', onWindowKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onWindowKeydown)
  clearTimeout(wakeTimer)
})
</script>

<template>
  <div class="terminus" :class="[themeClass, crtOn ? 'crt-on' : 'crt-off']">
    <div class="backdrop" aria-hidden="true"></div>

    <div class="frame" :class="{ waking }">
      <TerminalStatusBar
        :user="user"
        path="~"
        :crt="crtOn"
        :status="status"
        @toggle-crt="toggleCrt"
        @clear="clear"
        @fullscreen="requestFullscreen"
        @focus="focusPrompt"
      />

      <div class="viewport" @click="focusPrompt">
        <TerminalOutput :lines="lines" />
      </div>

      <TerminalPrompt
        ref="prompt"
        v-model="input"
        :user="user"
        path="~"
        :disabled="booting || !powered"
        @submit="onSubmit"
        @tab="onTab"
        @history="onHistory"
        @cancel="onCancel"
        @clear="clear"
      />

      <footer class="hints">
        <span class="mode" :class="{ live: powered && !booting }">
          <i aria-hidden="true"></i>
          {{ booting ? 'booting' : powered ? 'insert' : 'offline' }}
        </span>
        <span class="hint"><kbd>tab</kbd> complete</span>
        <span class="hint"><kbd>↑</kbd><kbd>↓</kbd> history</span>
        <span class="hint"><kbd>ctrl</kbd><kbd>l</kbd> clear</span>
        <span class="hint"><kbd>ctrl</kbd><kbd>c</kbd> cancel</span>
        <span class="hint"><kbd>help</kbd> commands</span>
        <span class="spacer"></span>
        <span class="server">terminus · heart-6502 · {{ theme }}</span>
      </footer>
    </div>

    <div class="crt" aria-hidden="true"></div>

    <Transition name="fade">
      <BootOverlay v-if="booting" @done="finishBoot" />
    </Transition>

    <Transition name="fade">
      <PowerOverlay v-if="!powered" :user="user" @power-on="handlePowerOn" />
    </Transition>

    <MatrixRain v-if="matrix" @done="endMatrix" />
    <ConfettiBurst v-if="confetti" :key="confetti" @done="endConfetti" />
  </div>
</template>

<style scoped>
.terminus {
  --gutter: clamp(14px, 2vw, 36px);

  container-type: inline-size;
  container-name: terminal;
  position: relative;
  height: 100%;
  min-height: 0;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: var(--bg);
  color: var(--text);
  font-family: var(--mono);
  font-size: clamp(13px, 0.34vw + 12.2px, 15px);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.terminus *,
.terminus *::before,
.terminus *::after {
  box-sizing: border-box;
}

.terminus ::selection {
  background: var(--selection);
  color: var(--text);
}

.backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(
      900px 520px at 12% -8%,
      color-mix(in srgb, var(--accent) 15%, transparent),
      transparent 68%
    ),
    radial-gradient(
      820px 500px at 104% 108%,
      color-mix(in srgb, var(--accent-2) 11%, transparent),
      transparent 68%
    ),
    radial-gradient(
      120% 90% at 50% 50%,
      transparent 42%,
      var(--shade) 100%
    );
}

.backdrop::after {
  content: "";
  position: absolute;
  inset: -1px;
  background-image: radial-gradient(
    color-mix(in srgb, var(--faint) 62%, transparent) 1px,
    transparent 1.4px
  );
  background-size: 26px 26px;
  opacity: 0.32;
  -webkit-mask-image: radial-gradient(
    ellipse 92% 74% at 50% 42%,
    #000 20%,
    transparent 82%
  );
  mask-image: radial-gradient(
    ellipse 92% 74% at 50% 42%,
    #000 20%,
    transparent 82%
  );
}

.frame {
  position: relative;
  z-index: 2;
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  transform-origin: center;
}

.frame.waking {
  animation: wake 0.78s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.viewport {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  cursor: text;
}

.hints {
  position: relative;
  z-index: 4;
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 0 0 auto;
  height: 30px;
  padding: 0 var(--gutter);
  border-top: 1px solid var(--line);
  background: color-mix(in srgb, var(--panel) 82%, transparent);
  font-size: 9px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--faint);
  user-select: none;
  overflow: hidden;
  white-space: nowrap;
}

.hints kbd {
  padding: 1px 4px;
  border: 1px solid var(--line);
  background: color-mix(in srgb, var(--text) 5%, transparent);
  color: var(--dim);
  font: inherit;
  letter-spacing: 0.08em;
}

.mode {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--faint);
  letter-spacing: 0.18em;
}

.mode.live {
  color: var(--accent);
}

.mode i {
  display: block;
  width: 5px;
  height: 5px;
  background: currentColor;
  box-shadow: 0 0 8px var(--glow);
  animation: pulse 2.1s ease-in-out infinite;
}

.spacer {
  flex: 1;
}

.server {
  color: var(--faint);
  letter-spacing: 0.1em;
}

.crt {
  position: absolute;
  inset: 0;
  z-index: 10;
  pointer-events: none;
  background:
    repeating-linear-gradient(
      to bottom,
      transparent 0,
      transparent 2px,
      var(--scan) 2px,
      var(--scan) 3px
    ),
    radial-gradient(
      ellipse 108% 82% at 50% 50%,
      transparent 56%,
      var(--shade) 100%
    );
  animation: flicker 7s ease-in-out infinite;
}

.crt::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: -16vh;
  height: 16vh;
  background: linear-gradient(
    to bottom,
    transparent,
    color-mix(in srgb, var(--accent) 4%, transparent),
    transparent
  );
  animation: sweep 11s linear infinite;
}

.crt-off .crt {
  display: none;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.32s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@keyframes wake {
  0% {
    opacity: 0;
    transform: scaleY(0.004);
    filter: brightness(2.4) saturate(1.5);
  }
  32% {
    opacity: 1;
  }
  58% {
    filter: brightness(1.14);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes flicker {
  0%,
  100% {
    opacity: 0.68;
  }
  46% {
    opacity: 0.63;
  }
  47% {
    opacity: 0.74;
  }
  78% {
    opacity: 0.66;
  }
}

@keyframes sweep {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(130vh);
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

@container terminal (max-width: 720px) {
  .hints {
    height: 26px;
    padding: 0 var(--gutter);
  }

  .hint,
  .server,
  .spacer {
    display: none;
  }

  .mode {
    margin-left: auto;
    margin-right: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .frame.waking {
    animation: none;
  }

  .crt {
    animation: none;
  }

  .crt::before {
    display: none;
  }

  .mode i {
    animation: none;
  }
}
</style>
