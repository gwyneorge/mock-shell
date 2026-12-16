# @gwyneorge/mock-shell

A retro CRT interactive terminal shell component for Vue 3 — complete with boot sequence, Matrix rain, confetti burst, Web Audio tones, keyboard history, tab completion, and switchable phosphor/ice/amber/paper themes.

## Installation

```bash
pnpm add @gwyneorge/mock-shell
```

## Usage

```vue
<script setup lang="ts">
import { TerminusShell } from '@gwyneorge/mock-shell'
import '@gwyneorge/mock-shell/style.css'
</script>

<template>
  <div style="height: 100vh">
    <TerminusShell user="guest" full-name="Visitor" />
  </div>
</template>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `user` | `string` | `'guest'` | Prompt username (`user@terminus:~`) |
| `fullName` | `string` | `'guest'` | Greeting name shown in welcome/about |
| `showBoot` | `boolean` | `true` | Show the retro boot overlay on mount |
| `crt` | `boolean` | `true` | Enable CRT scanline overlay by default |
| `wideBanner` | `string` | built-in ASCII | Custom ASCII banner for wide viewports |
| `compactBanner` | `string` | built-in ASCII | Custom ASCII banner for narrow viewports |