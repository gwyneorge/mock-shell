import { reactive, readonly, toRefs } from 'vue'

export const MEDIA_QUERIES = {
  narrow: '(max-width: 760px)',
  wide: '(min-width: 960px)',
  coarsePointer: '(pointer: coarse)',
} as const

export type MediaQueryName = keyof typeof MEDIA_QUERIES

type MediaState = Record<MediaQueryName, boolean>

const DEFAULTS: MediaState = {
  narrow: false,
  wide: true,
  coarsePointer: false,
}

const state = reactive<MediaState>({ ...DEFAULTS })

function attach(
  query: string,
  onChange: (matches: boolean) => void
): void {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return
  }

  const list = window.matchMedia(query)
  onChange(list.matches)

  if (typeof list.addEventListener === 'function') {
    list.addEventListener('change', (event) => onChange(event.matches))
  } else if (typeof list.addListener === 'function') {
    list.addListener((event) => onChange(event.matches))
  }
}

for (const name of Object.keys(MEDIA_QUERIES) as MediaQueryName[]) {
  attach(MEDIA_QUERIES[name], (matches) => {
    state[name] = matches
  })
}

export const media = readonly(state)

export function useMediaQuery() {
  return toRefs(media)
}
