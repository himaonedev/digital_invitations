import { ref } from 'vue'

export function useRequestFeedback() {
  const busy = ref(false)
  const message = ref('')
  const failed = ref(false)

  async function run(action: () => Promise<void>) {
    if (busy.value) return
    busy.value = true
    message.value = ''
    failed.value = false
    try {
      await action()
    } catch (error) {
      const detail = error as { data?: { error?: string } } | undefined
      message.value = detail?.data?.error || 'Permintaan gagal. Coba lagi.'
      failed.value = true
    } finally {
      busy.value = false
    }
  }

  return { busy, message, failed, run }
}
