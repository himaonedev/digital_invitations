<script setup lang="ts">
import type { Account } from '../../types/invitations'
import { useRequestFeedback } from '../../composables/useRequestFeedback'
import LoginForm from './LoginForm.vue'
import InvitationWorkspace from './InvitationWorkspace.vue'
import TemplateWorkspace from './TemplateWorkspace.vue'

defineProps<{ domain: string }>()
const request = useRequestFetch()
const nuxtApp = useNuxtApp()
const { data: account, error: accountError, refresh: refreshAccount } = await useAsyncData(
  'identity', async () => ({ user: await request<Account | null>('/api/me') }),
)
const currentUser = computed(() => account.value?.user)
const view = ref<'invitations' | 'templates'>('invitations')
const { busy, message, failed, run } = useRequestFeedback()

async function refreshIdentity() {
  await refreshAccount()
  if (accountError.value) throw accountError.value
}

function refreshActiveTemplates() {
  const ownerId = currentUser.value?.id
  if (ownerId) {
    return nuxtApp.runWithContext(() => refreshNuxtData('active-templates-' + ownerId))
  }
}

function logout() {
  return run(async () => {
    await $fetch('/api/auth/logout', { method: 'POST', body: {} })
    await refreshIdentity()
    view.value = 'invitations'
  })
}
</script>

<template>
  <div class="shell">
    <header class="topbar">
      <a class="brand" href="/">Ruang<span>Undangan</span></a>
      <nav v-if="currentUser">
        <button class="secondary" @click="view = 'invitations'">Undangan</button>
        <button v-if="currentUser.admin" class="secondary" @click="view = 'templates'">Template</button>
        <button class="secondary" :disabled="busy" @click="logout">Keluar</button>
      </nav>
    </header>
    <LoginForm v-if="!currentUser" :account-error="Boolean(accountError)" :refresh-account="refreshIdentity" />
    <main v-else :key="currentUser.id" class="dashboard">
      <p class="eyebrow">{{ currentUser.email }}</p>
      <h1>{{ view === 'templates' ? 'Template' : 'Undanganmu' }}</h1>
      <p v-if="message" class="notice" :class="{ error: failed }" role="status">{{ message }}</p>
      <div v-show="view === 'invitations'">
        <Suspense>
          <InvitationWorkspace :domain="domain" :owner-id="currentUser.id" />
          <template #fallback><p>Memuat undangan…</p></template>
        </Suspense>
      </div>
      <div v-if="currentUser.admin" v-show="view === 'templates'">
        <Suspense>
          <TemplateWorkspace :owner-id="currentUser.id" @saved="refreshActiveTemplates" />
          <template #fallback><p>Memuat template…</p></template>
        </Suspense>
      </div>
    </main>
  </div>
</template>

