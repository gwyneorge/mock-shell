<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

const emit = defineEmits<{ done: [] }>()

const colors = ['#35b7da', '#ffcf6b', '#7effc4', '#ff8b98', '#d6d2c8']

const pieces = Array.from({ length: 72 }, (_, index) => ({
  id: index,
  left: `${Math.random() * 100}%`,
  width: `${4 + Math.round(Math.random() * 5)}px`,
  height: `${6 + Math.round(Math.random() * 8)}px`,
  background: colors[index % colors.length],
  delay: `${(Math.random() * 0.5).toFixed(2)}s`,
  duration: `${(1.9 + Math.random() * 1.8).toFixed(2)}s`,
  drift: `${(Math.random() * 180 - 90).toFixed(0)}px`,
  spin: `${(Math.random() * 900 - 450).toFixed(0)}deg`,
}))

let finished = false
let timer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  timer = setTimeout(() => {
    if (finished) return
    finished = true
    emit('done')
  }, 4600)
})

onUnmounted(() => {
  finished = true
  clearTimeout(timer)
})
</script>

<template>
  <Teleport to="body">
    <div class="confetti" aria-hidden="true">
      <span
        v-for="piece in pieces"
        :key="piece.id"
        class="piece"
        :style="{
          left: piece.left,
          width: piece.width,
          height: piece.height,
          background: piece.background,
          animationDelay: piece.delay,
          animationDuration: piece.duration,
          '--drift': piece.drift,
          '--spin': piece.spin,
        }"
      ></span>
    </div>
  </Teleport>
</template>

<style scoped>
.confetti {
  position: fixed;
  inset: 0;
  z-index: 9001;
  overflow: hidden;
  pointer-events: none;
}

.piece {
  position: absolute;
  top: -20px;
  display: block;
  animation-name: fall;
  animation-timing-function: linear;
  animation-fill-mode: both;
}

@keyframes fall {
  from {
    transform: translate3d(0, 0, 0) rotate(0deg);
    opacity: 1;
  }
  to {
    transform: translate3d(var(--drift), 112vh, 0) rotate(var(--spin));
    opacity: 0.85;
  }
}
</style>
