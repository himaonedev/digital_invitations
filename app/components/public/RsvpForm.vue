<script setup lang="ts">
import type { RsvpInput } from '../../types/invitations'
import { useRequestFeedback } from '../../composables/useRequestFeedback'
import { buildRsvpPayload } from '../../utils/invitation'

const props = defineProps<{ slug: string }>()
const rsvp = reactive<RsvpInput>({ name: '', attending: true, guests: 1 })
const { busy, message, failed, run } = useRequestFeedback()
function sendReply() {
  return run(async () => {
    await $fetch('/api/public/' + props.slug + '/rsvps', { method: 'POST', body: buildRsvpPayload(rsvp) })
    message.value = 'Terima kasih. Konfirmasimu sudah diterima.'
    rsvp.name = ''
  })
}
</script>

<template>
  <section class="event reply">
    <h2>Konfirmasi kehadiran</h2>
    <form class="stack" @submit.prevent="sendReply">
      <label>Nama <input v-model="rsvp.name" required maxlength="100" autocomplete="name"></label>
      <label>Kehadiran <select v-model="rsvp.attending"><option :value="true">Hadir</option><option :value="false">Tidak hadir</option></select></label>
      <label v-if="rsvp.attending">Jumlah tamu <input v-model.number="rsvp.guests" type="number" min="1" max="10" required></label>
      <button :disabled="busy">Kirim RSVP</button>
    </form>
    <p v-if="message" :class="{ error: failed }" role="status">{{ message }}</p>
  </section>
</template>

