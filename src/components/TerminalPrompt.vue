<script setup lang="ts">
import { nextTick, ref, useTemplateRef, watch } from 'vue'

defineProps({
  user: { type: String, default: 'visitor' },
  path: { type: String, default: '~' },
  disabled: { type: Boolean, default: false },
})

const model = defineModel<string>({ default: '' })

const emit = defineEmits<{
  submit: [value: string]
  tab: [value: string]
  cancel: []
  clear: []
  history: [step: number]
}>()

const input = useTemplateRef<HTMLInputElement>('input')
const focused = ref(false)
const composing = ref(false)

async function syncCaret(): Promise<void> {
  await nextTick()
  const element = input.value
  if (!element) return
  try {
    element.setSelectionRange(element.value.length, element.value.length)
  } catch {
    /* some browsers do not care */
  }
}

watch(model, () => {
  // Moving the caret mid-composition can break IME candidate selection.
  if (composing.value) return
  void syncCaret()
})

function onCompositionEnd(): void {
  composing.value = false
  void syncCaret()
}

function focus(): void {
  input.value?.focus()
}

defineExpose({ focus })

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    event.preventDefault()
    // Enter also confirms IME candidates; never submit mid-composition.
    if (event.isComposing || event.keyCode === 229) return
    emit('submit', model.value)
    return
  }

  if (event.key === 'Tab') {
    event.preventDefault()
    emit('tab', model.value)
    return
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault()
    emit('history', -1)
    return
  }

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    emit('history', 1)
    return
  }

  if (event.ctrlKey && !event.metaKey && !event.altKey) {
    const key = event.key.toLowerCase()
    if (key === 'l') {
      event.preventDefault()
      emit('clear')
      return
    }
    if (key === 'c') {
      event.preventDefault()
      emit('cancel')
      return
    }
    if (key === 'u') {
      event.preventDefault()
      model.value = ''
      return
    }
  }

  if (event.key === 'Escape') {
    model.value = ''
  }
}
</script>

<template>
  <div class="prompt-zone" @click="focus">
    <div class="prompt" :class="{ focused }">
      <span class="p-user">{{ user }}@terminus</span><span class="p-sep">:</span><span class="p-path">{{ path }}</span>
      <span class="p-caret" aria-hidden="true">❯</span>
      <span class="p-typed">{{ model }}<span class="cursor" /></span>
      <span v-if="!model" class="p-placeholder">type <b>help</b> and press enter</span>
      <input
        ref="input"
        v-model="model"
        class="native"
        type="text"
        :disabled="disabled"
        autocomplete="off"
        autocapitalize="off"
        autocorrect="off"
        spellcheck="false"
        enterkeyhint="send"
        aria-label="Terminal command"
        @keydown="onKeydown"
        @compositionstart="composing = true"
        @compositionend="onCompositionEnd"
        @focus="focused = true"
        @blur="focused = false"
      />
    </div>
  </div>
</template>

<style scoped>
.prompt-zone {
  position: relative;
  z-index: 4;
  flex: 0 0 auto;
  padding: 16px var(--gutter, 26px) 18px;
  border-top: 1px solid var(--line);
  background:
    linear-gradient(to bottom, color-mix(in srgb, var(--panel) 72%, transparent), transparent 160%);
  cursor: text;
}

.prompt-zone:focus-within::after {
  content: "";
  position: absolute;
  left: 0;
  top: 10px;
  bottom: 10px;
  width: 2px;
  background: var(--accent);
  box-shadow: 0 0 14px var(--glow);
}

.prompt-zone::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: -90px;
  height: 90px;
  pointer-events: none;
  background: linear-gradient(to bottom, transparent, var(--bg));
  opacity: 0.9;
}

.prompt {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.45ch;
  min-height: 1.7em;
  font-size: clamp(13px, 0.34vw + 12.3px, 15px);
  line-height: 1.6;
  letter-spacing: 0.01em;
}

.p-user { color: var(--accent); }
.p-sep { color: var(--faint); }
.p-path { color: var(--accent-2); }

.p-caret {
  margin-left: 0.6ch;
  color: var(--accent);
  text-shadow: 0 0 12px var(--glow);
  font-weight: 700;
}

.p-typed {
  color: var(--text);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.p-placeholder {
  color: var(--faint);
  user-select: none;
}

.p-placeholder b {
  color: var(--dim);
  font-weight: 400;
}

.cursor {
  display: inline-block;
  width: 0.58ch;
  height: 1.02em;
  margin-left: 0.1ch;
  vertical-align: -0.14em;
  background: var(--accent);
  box-shadow: 0 0 14px var(--glow);
  animation: blink 1.08s steps(2, start) infinite;
}

.prompt:not(.focused) .cursor {
  opacity: 0.28;
  animation: none;
}

.native {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: transparent;
  caret-color: transparent;
  opacity: 0;
  font-size: 16px;
}

@keyframes blink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}

@media (max-width: 640px) {
  .prompt-zone {
    padding: 12px var(--gutter, 14px) 14px;
  }

  .p-placeholder {
    font-size: 0.9em;
  }
}
</style>
