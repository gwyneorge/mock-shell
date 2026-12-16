<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

const emit = defineEmits<{ done: [] }>()

function bits() {
  let text = ''
  for (let index = 0; index < 22; index += 1) {
    text += (Math.random() > 0.5 ? '1' : '0') + '\n'
  }
  return text
}

const columns = Array.from({ length: 34 }, (_, index) => ({
  left: `${(index / 34) * 100}%`,
  delay: `${(Math.random() * -4).toFixed(2)}s`,
  duration: `${(2.2 + Math.random() * 2.2).toFixed(2)}s`,
  text: bits(),
}))

let finished = false
let armed = false
let timer: ReturnType<typeof setTimeout> | undefined
let armTimer: ReturnType<typeof setTimeout> | undefined

function finish(): void {
  if (finished) return
  finished = true
  window.removeEventListener('keydown', onKeydown)
  emit('done')
}

function onKeydown(): void {
  // The keydown that launched `matrix` can still be propagating when this
  // component mounts. Give it a moment before accepting wake-up keys.
  if (!armed) return
  finish()
}

onMounted(() => {
  timer = setTimeout(finish, 9000)
  armTimer = setTimeout(() => {
    armed = true
  }, 350)
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  finished = true
  clearTimeout(timer)
  clearTimeout(armTimer)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div class="rain" @click="finish">
      <span
        v-for="(column, index) in columns"
        :key="index"
        class="column"
        :style="{
          left: column.left,
          animationDelay: column.delay,
          animationDuration: column.duration,
        }"
      >{{ column.text }}</span>
      <p class="hint">click or press any key to wake up</p>
    </div>
  </Teleport>
</template>

<style scoped>
.rain {
  position: fixed;
  inset: 0;
  z-index: 9000;
  overflow: hidden;
  background: rgba(2, 10, 6, 0.72);
  backdrop-filter: blur(1px);
  cursor: pointer;
}

.column {
  position: absolute;
  top: -120%;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 1.15;
  white-space: pre;
  color: #7dffb0;
  text-shadow: 0 0 8px rgba(77, 255, 136, 0.8), 0 0 22px rgba(77, 255, 136, 0.35);
  animation-name: rain;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  user-select: none;
}

.hint {
  position: absolute;
  left: 50%;
  bottom: 28px;
  margin: 0;
  transform: translateX(-50%);
  font-family: ui-monospace, monospace;
  font-size: 10px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba(125, 255, 176, 0.6);
  white-space: nowrap;
}

@keyframes rain {
  from { transform: translateY(0); }
  to { transform: translateY(240vh); }
}
</style>
