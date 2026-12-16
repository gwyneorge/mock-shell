<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

defineProps({
  user: { type: String, default: 'visitor' },
})

const emit = defineEmits<{ 'power-on': [] }>()

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    event.preventDefault()
    if (event.isComposing || event.keyCode === 229) return
    emit('power-on')
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="power">
    <div class="panel">
      <div class="icon" aria-hidden="true"></div>
      <p class="eyebrow">session ended</p>
      <h2>{{ user }}@terminus is offline.</h2>
      <p class="copy">the cursor will wait. it is very patient.</p>
      <button type="button" @click="emit('power-on')">power on</button>
      <p class="hint">or press enter</p>
    </div>
  </div>
</template>

<style scoped>
.power {
  position: absolute;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 24px;
  background:
    radial-gradient(ellipse 55% 45% at 50% 50%, var(--glow), transparent 70%),
    var(--bg);
}

.panel {
  width: min(440px, 100%);
  padding: 36px 30px 28px;
  text-align: center;
  background: color-mix(in srgb, var(--panel) 84%, transparent);
  border: 1px solid var(--line);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
}

.icon {
  position: relative;
  width: 34px;
  height: 34px;
  margin: 0 auto 24px;
  border: 3px solid var(--accent);
  border-top-color: transparent;
  border-radius: 50%;
  box-shadow: 0 0 22px var(--glow);
}

.icon::after {
  content: "";
  position: absolute;
  left: 50%;
  top: -8px;
  width: 3px;
  height: 18px;
  transform: translateX(-50%);
  background: var(--accent);
}

.eyebrow {
  margin: 0 0 10px;
  font-size: 9px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--dim);
}

h2 {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 400;
  color: var(--text);
}

.copy {
  margin: 0 0 26px;
  font-size: 11px;
  color: var(--dim);
}

button {
  appearance: none;
  padding: 10px 22px;
  border: 1px solid var(--accent);
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  color: var(--accent);
  font: inherit;
  font-size: 11px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

button:hover,
button:focus-visible {
  background: var(--accent);
  color: var(--bg);
  outline: none;
}

.hint {
  margin: 14px 0 0;
  font-size: 9px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--faint);
}
</style>
