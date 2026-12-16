import { computed, ref, watch } from 'vue'
import type { Theme } from '../types/terminal'
import { readStored, writeStored } from '../lib/storage'

/* 
* TODO:
* add more themes
*/ 

export const THEMES: Theme[] = [
  { id: 'ice', label: 'Ice Blue' },
  { id: 'phosphor', label: 'Phosphor' },
  { id: 'amber', label: 'Amber' },
  { id: 'paper', label: 'Paper' },
]

const STORAGE_KEY = 'terminus.theme'

const theme = ref<string>(
  THEMES.find((item) => item.id === readStored(STORAGE_KEY))?.id ?? 'ice'
)

watch(theme, (value) => {
  writeStored(STORAGE_KEY, value)
})

export function useTheme() {
  const themeLabel = computed(
    () => THEMES.find((item) => item.id === theme.value)?.label ?? theme.value
  )

  function setTheme(id: string): boolean {
    const next = String(id || '').toLowerCase()
    if (!THEMES.some((item) => item.id === next)) return false
    theme.value = next
    return true
  }

  function cycleTheme(): string {
    const index = THEMES.findIndex((item) => item.id === theme.value)
    theme.value = THEMES[(index + 1) % THEMES.length].id
    return theme.value
  }

  return { theme, themes: THEMES, themeLabel, setTheme, cycleTheme }
}
