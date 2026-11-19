<script setup lang="ts">
import DashboardShell from './components/dashboard/DashboardShell.vue'
import InvitationPage from './components/public/InvitationPage.vue'
import { resolveInvitationView } from './utils/invitation'

if (import.meta.server) useResponseHeader('cache-control').value = 'no-store'
const request = useRequestFetch()
const address = useRequestURL()
const { data: settings } = await useAsyncData('settings', () => request<{ domain: string }>('/api/config'))
const domain = computed(() => settings.value?.domain || 'localhost')
const view = computed(() => resolveInvitationView(address, domain.value))
</script>

<template>
  <Suspense>
    <DashboardShell v-if="view.kind === 'dashboard'" :domain="domain" />
    <InvitationPage v-else :view="view" />
  </Suspense>
</template>

