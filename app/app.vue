<script setup lang="ts">
import { resolveInvitationView } from './lib/invitation';
import DashboardShell from './modules/dashboard/components/DashboardShell.vue';
import InvitationPage from './modules/public/components/InvitationPage.vue';

if (import.meta.server) useResponseHeader('cache-control').value = 'no-store';
const request = useRequestFetch();
const address = useRequestURL();
const { data: settings } = await useAsyncData('settings', () => request<{ domain: string }>('/api/config'));
const domain = computed(() => settings.value?.domain || 'localhost');
const view = computed(() => resolveInvitationView(address, domain.value));
</script>

<template>
  <Suspense>
    <DashboardShell v-if="view.kind === 'dashboard'" :domain="domain" />
    <InvitationPage v-else :view="view" />
  </Suspense>
</template>
