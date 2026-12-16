<script setup lang="ts">
import { computed } from 'vue'
import type { PropType } from 'vue'
import type { TerminalLine as TerminalLineModel } from '../types/terminal'

const props = defineProps({
  line: { type: Object as PropType<TerminalLineModel>, required: true },
})

const kind = computed(() => props.line.type || 'text')
const hasSpans = computed(() => Array.isArray(props.line.spans))
</script>

<template>
  <div class="line" :class="'line-' + kind">
    <template v-if="kind === 'command'">
      <span class="c-user">{{ line.user }}@terminus</span><span class="c-sep">:</span><span class="c-path">{{ line.path }}</span><span class="c-dollar">$&nbsp;</span><span class="c-text">{{ line.text }}</span>
    </template>

    <pre v-else-if="kind === 'ascii'" class="ascii" aria-hidden="true">{{ line.text }}</pre>

    <p v-else-if="hasSpans" class="spans">
      <span
        v-for="(span, index) in line.spans"
        :key="index"
        :class="'t-' + (span.cls ?? 'text')"
      >{{ span.text }}</span>
    </p>

    <p v-else class="plain">{{ line.text }}</p>
  </div>
</template>

<style scoped>
.line {
  margin: 0;
  padding: 0;
  line-height: 1.62;
  color: var(--text);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.line-command {
  padding-top: 0.55em;
  padding-bottom: 0.12em;
}

.line-command:first-child {
  padding-top: 0;
}

.plain,
.spans {
  margin: 0;
  font: inherit;
  white-space: inherit;
}

.ascii {
  margin: 0;
  padding: 0;
  font: inherit;
  font-size: 0.86em;
  line-height: 1.22;
  color: var(--accent);
  white-space: pre;
  overflow-x: auto;
  text-shadow: 0 0 12px var(--glow);
}

.line-dim { color: var(--dim); }
.line-accent { color: var(--accent); }
.line-error { color: var(--danger); }
.line-success { color: var(--success); }
.line-warn { color: var(--warn); }
.line-ascii { color: var(--accent); }

.c-user { color: var(--accent); }
.c-sep { color: var(--dim); }
.c-path { color: var(--accent-2); }
.c-dollar { color: var(--dim); }
.c-text { color: var(--text); }

.t-text { color: var(--text); }
.t-dim { color: var(--dim); }
.t-accent { color: var(--accent); }
.t-accent-2 { color: var(--accent-2); }
.t-error { color: var(--danger); }
.t-success { color: var(--success); }
.t-warn { color: var(--warn); }
.t-faint { color: var(--faint); }

.t-key {
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent);
  padding: 0 0.32em;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}
</style>
