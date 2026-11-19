<script setup lang="ts">
import { useRequestFeedback } from '../../composables/useRequestFeedback'

const props = defineProps<{ accountError: boolean; refreshAccount: () => Promise<void> }>()
const form = reactive({ email: '', password: '' })
const registering = ref(false)
const { busy, message, failed, run } = useRequestFeedback()
function authenticate() {
  return run(async () => {
    await $fetch('/api/auth/' + (registering.value ? 'register' : 'login'), { method: 'POST', body: form })
    form.password = ''
    await props.refreshAccount()
  })
}
</script>

<template>
  <main class="welcome">
    <div class="intro">
      <p class="eyebrow">Undangan digital</p>
      <h1>Satu tautan untuk hari bahagiamu.</h1>
      <p>Pilih template, isi detail pernikahan, dan bagikan alamat undangan untuk menerima RSVP.</p>
    </div>
    <section class="card">
      <h2>{{ registering ? 'Buat akun' : 'Masuk' }}</h2>
      <form class="stack" @submit.prevent="authenticate">
        <label>Email <input v-model.trim="form.email" type="email" autocomplete="email" required></label>
        <label>Kata sandi <input v-model="form.password" type="password" :autocomplete="registering ? 'new-password' : 'current-password'" minlength="8" maxlength="128" required></label>
        <button :disabled="busy">{{ registering ? 'Daftar' : 'Masuk' }}</button>
      </form>
      <button class="text-button" @click="registering = !registering; message = ''">{{ registering ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar' }}</button>
      <p v-if="message || accountError" :class="{ error: failed || accountError }" role="status">{{ message || 'API belum terhubung.' }}</p>
    </section>
  </main>
</template>

