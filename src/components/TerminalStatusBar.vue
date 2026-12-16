<script setup lang="ts">
import { useClock } from '../composables/useClock'
import { useSound } from '../composables/useSound'
import { useTheme } from '../composables/useTheme'

defineProps({
  user: { type: String, default: 'visitor' },
  path: { type: String, default: '~' },
  crt: { type: Boolean, default: true },
  status: { type: String, default: 'ready' },
})

const emit = defineEmits<{
  'toggle-crt': []
  clear: []
  fullscreen: []
  focus: []
}>()

const { time } = useClock()
const { theme, themeLabel, cycleTheme } = useTheme()
const { muted, toggle } = useSound()
</script>

<template>
  <header class="topbar" @click="emit('focus')">
    <div class="brand">
      <span class="pixel" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <span class="name">TERMINUS</span>
      <span class="version">v1.985</span>
      <span class="badge">OS</span>
    </div>

    <div class="session">
      <span class="who">{{ user }}@terminus</span>
      <span class="path">:{{ path }}</span>
    </div>

    <div class="spacer"></div>

    <span class="online" :class="{ busy: status !== 'ready' }">
      <i aria-hidden="true"></i>{{ status }}
    </span>
    <span class="clock">{{ time }}</span>

    <nav class="controls" aria-label="Terminal controls">
      <button type="button" :title="`Theme: ${themeLabel} · click to cycle`" @click="cycleTheme">
        theme<span class="colon">:</span><span class="value">{{ theme }}</span>
      </button>
      <button type="button" :title="muted ? 'Unmute interface sounds' : 'Mute interface sounds'" @click="toggle">
        sound<span class="colon">:</span><span class="value">{{ muted ? 'off' : 'on' }}</span>
      </button>
      <button type="button" :title="crt ? 'Hide CRT scanlines' : 'Show CRT scanlines'" @click="emit('toggle-crt')">
        crt<span class="colon">:</span><span class="value">{{ crt ? 'on' : 'off' }}</span>
      </button>
      <button type="button" title="Clear the screen · ctrl+l" class="hide-small" @click="emit('clear')">
        clear
      </button>
      <button type="button" title="Toggle fullscreen" class="hide-small" @click="emit('fullscreen')">
        full
      </button>
    </nav>
  </header>
</template>

<style scoped>
.topbar {
  position: relative;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 0 0 auto;
  height: 46px;
  padding: 0 clamp(12px, 1.6vw, 26px);
  background: color-mix(in srgb, var(--panel) 84%, transparent);
  border-bottom: 1px solid var(--line);
  backdrop-filter: blur(10px);
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--dim);
  user-select: none;
}

.brand {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--text);
}

.pixel {
  display: grid;
  grid-template-columns: repeat(2, 4px);
  grid-template-rows: repeat(2, 4px);
  gap: 1px;
}

.pixel i {
  display: block;
  background: var(--accent);
  box-shadow: 0 0 7px var(--glow);
}

.pixel i:nth-child(2),
.pixel i:nth-child(3) {
  opacity: 0.32;
}

.name {
  font-weight: 700;
  letter-spacing: 0.24em;
}

.version {
  color: var(--dim);
  font-size: 9px;
  letter-spacing: 0.08em;
}

.badge {
  margin-left: 2px;
  padding: 1px 5px;
  font-size: 8px;
  letter-spacing: 0.14em;
  color: var(--accent);
  border: 1px solid color-mix(in srgb, var(--accent) 34%, transparent);
  background: color-mix(in srgb, var(--accent) 9%, transparent);
}

.session {
  display: flex;
  align-items: baseline;
  gap: 0;
  padding-left: 16px;
  border-left: 1px solid var(--line);
  letter-spacing: 0.02em;
  text-transform: none;
  font-size: 11px;
}

.who { color: var(--accent); }
.path { color: var(--accent-2); }

.spacer { flex: 1; }

.online {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--success);
  font-size: 9px;
}

.online i {
  display: block;
  width: 6px;
  height: 6px;
  background: var(--success);
  box-shadow: 0 0 9px color-mix(in srgb, var(--success) 70%, transparent);
  animation: pulse 2.4s ease-in-out infinite;
}

.online.busy { color: var(--warn); }
.online.busy i { background: var(--warn); animation-duration: 0.8s; }

.clock {
  color: var(--text);
  letter-spacing: 0.1em;
  font-variant-numeric: tabular-nums;
  font-size: 11px;
}

.controls {
  display: flex;
  align-items: center;
  gap: 2px;
  padding-left: 12px;
  border-left: 1px solid var(--line);
}

.controls button {
  appearance: none;
  padding: 5px 7px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--dim);
  font: inherit;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  cursor: pointer;
  transition: color 0.15s, border-color 0.15s, background 0.15s;
}

.controls button:hover,
.controls button:focus-visible {
  color: var(--accent);
  border-color: var(--line);
  background: color-mix(in srgb, var(--accent) 8%, transparent);
  outline: none;
}

.colon { opacity: 0.45; }
.value { color: var(--text); }

.controls button:hover .value { color: var(--accent); }

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

@container terminal (max-width: 940px) {
  .session,
  .clock {
    display: none;
  }
}

@container terminal (max-width: 720px) {
  .topbar {
    gap: 10px;
    height: 42px;
  }

  .online,
  .hide-small,
  .version,
  .badge {
    display: none;
  }

  .controls {
    padding-left: 0;
    border-left: 0;
  }

  .controls button {
    padding: 5px;
    letter-spacing: 0.04em;
  }
}

@container terminal (max-width: 420px) {
  .name {
    letter-spacing: 0.14em;
  }

  .controls button:nth-child(2) {
    display: none;
  }
}
</style>
