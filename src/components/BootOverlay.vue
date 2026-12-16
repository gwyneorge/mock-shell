<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const emit = defineEmits(['done'])

const steps = [
  { text: 'TERMINUS OS 1.985 · checking the vibes', pct: 8 },
  { text: 'memory ................ 640K ok', pct: 26 },
  { text: 'display ............... CRT ready', pct: 46 },
  { text: 'loading vue runtime ... ok', pct: 68 },
  { text: 'mount /dev/dreams ..... ok', pct: 84 },
  { text: 'starting shell ........ ok', pct: 100 },
]

const lines = ref<string[]>([])
const progress = ref(0)
let finished = false

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms))

function finish(): void {
  if (finished) return
  finished = true
  emit('done')
}

async function run(): Promise<void> {
  for (const step of steps) {
    if (finished) return
    lines.value.push(step.text)
    progress.value = step.pct
    await sleep(175)
  }
  if (finished) return
  await sleep(280)
  finish()
}

onMounted(() => {
  run()
  window.addEventListener('keydown', finish, { once: true })
  window.addEventListener('pointerdown', finish, { once: true })
})

onUnmounted(() => {
  finished = true
  window.removeEventListener('keydown', finish)
  window.removeEventListener('pointerdown', finish)
})
</script>

<template>
  <div class="boot" @click="finish">
    <div class="panel">
      <div class="logo" aria-hidden="true">
        <span class="logo-dot"></span>
        <span class="logo-name">TERMINUS</span>
        <span class="logo-os">OS</span>
      </div>

      <div class="lines">
        <p v-for="(line, index) in lines" :key="index">
          <span class="prompt">&gt;</span> {{ line }}
          <span class="ok">[ ok ]</span>
        </p>
      </div>

      <div class="bar" role="progressbar" aria-label="Boot progress" :aria-valuenow="progress" aria-valuemin="0" aria-valuemax="100">
        <span :style="{ width: progress + '%' }"></span>
      </div>

      <div class="meta">
        <span>{{ progress }}%</span>
        <span>press any key to skip</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.boot {
  position: absolute;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 24px;
  background:
    radial-gradient(ellipse 60% 50% at 50% 45%, var(--glow), transparent 70%),
    var(--bg);
}

.panel {
  width: min(560px, 100%);
  padding: 26px 28px 20px;
  background: color-mix(in srgb, var(--panel) 84%, transparent);
  border: 1px solid var(--line);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 10%, transparent), 0 24px 60px rgba(0, 0, 0, 0.45);
}

.logo {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 22px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--line);
}

.logo-dot {
  width: 9px;
  height: 9px;
  background: var(--accent);
  box-shadow: 0 0 14px var(--accent);
  animation: blink 1.1s steps(2, start) infinite;
}

.logo-name {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.24em;
  color: var(--text);
}

.logo-os {
  font-size: 11px;
  letter-spacing: 0.2em;
  color: var(--accent);
}

.lines {
  min-height: 168px;
  font-size: 12px;
  line-height: 1.75;
  color: var(--dim);
}

.lines p {
  margin: 0;
  white-space: pre-wrap;
}

.prompt { color: var(--accent); }

.ok {
  color: var(--success);
  opacity: 0.9;
}

.bar {
  height: 6px;
  margin-top: 18px;
  background: var(--panel-2);
  border: 1px solid var(--line);
}

.bar span {
  display: block;
  height: 100%;
  background: var(--accent);
  box-shadow: 0 0 14px var(--glow);
  transition: width 0.18s ease;
}

.meta {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
  font-size: 9px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--faint);
}

@keyframes blink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}

@media (max-width: 640px) {
  .panel {
    padding: 20px 18px 16px;
  }

  .lines {
    min-height: 190px;
    font-size: 11px;
  }
}
</style>
