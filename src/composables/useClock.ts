import { computed, onUnmounted, ref } from 'vue'

const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
})

const dateFormat = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
})

export function useClock() {
  const now = ref<Date>(new Date())
  const timer = setInterval(() => {
    now.value = new Date()
  }, 1000)

  onUnmounted(() => clearInterval(timer))

  const time = computed(() => timeFormat.format(now.value))
  const date = computed(() => dateFormat.format(now.value))

  return { now, time, date }
}
