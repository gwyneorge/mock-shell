<script setup lang="ts">
import { nextTick, onMounted, useTemplateRef, watch } from 'vue'
import type { PropType } from 'vue'
import TerminalLine from './TerminalLine.vue'
import type { TerminalLine as TerminalLineModel } from '../types/terminal'

const props = defineProps({
  lines: { type: Array as PropType<TerminalLineModel[]>, required: true },
})

const scroller = useTemplateRef<HTMLElement>('scroller')

function scrollToEnd(behavior: ScrollBehavior = 'auto'): void {
  nextTick(() => {
    const element = scroller.value
    if (!element) return
    element.scrollTo({ top: element.scrollHeight, behavior })
  })
}

watch(
  () => props.lines.length,
  () => scrollToEnd('smooth')
)

onMounted(() => scrollToEnd())

defineExpose({ scrollToEnd })
</script>

<template>
  <div ref="scroller" class="output" role="log" aria-live="polite">
    <TransitionGroup name="line" tag="div" class="lines">
      <TerminalLine v-for="line in lines" :key="line.id" :line="line" />
    </TransitionGroup>
  </div>
</template>

<style scoped>
.output {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 24px var(--gutter, 26px) 4px;
  scrollbar-width: thin;
  scrollbar-color: var(--faint) transparent;
}

.output::-webkit-scrollbar {
  width: 10px;
}

.output::-webkit-scrollbar-track {
  background: transparent;
}

.output::-webkit-scrollbar-thumb {
  background: var(--faint);
  border: 3px solid var(--bg);
}

.output::-webkit-scrollbar-thumb:hover {
  background: var(--accent);
}

.lines {
  display: flex;
  flex-direction: column;
  gap: 0;
  min-height: 100%;
}

.line-enter-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.line-enter-from {
  opacity: 0;
  transform: translateY(3px);
}

@media (max-width: 640px) {
  .output {
    padding: 18px var(--gutter, 14px) 2px;
  }
}
</style>
