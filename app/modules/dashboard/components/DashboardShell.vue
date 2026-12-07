<script setup lang="ts">
import { LayoutTemplate, LogOut, Mail } from 'lucide-vue-next';
import { useRequestFeedback } from '../../../composables/useRequestFeedback';
import { Alert, AlertDescription } from '../../../components/ui/alert';
import { Button } from '../../../components/ui/button';
import { AuthClientService } from '../../auth/auth.service';
import type { Account } from '../../auth/auth.types';
import LoginForm from '../../auth/components/LoginForm.vue';
import InvitationWorkspace from '../../invitations/components/InvitationWorkspace.vue';
import TemplateWorkspace from '../../templates/components/TemplateWorkspace.vue';

defineProps<{ domain: string }>();
const request = useRequestFetch();
const nuxtApp = useNuxtApp();

const { data: account, error: accountError, refresh: refreshAccount } = await useAsyncData(
  'identity',
  async () => ({ user: await request<Account | null>('/api/me') }),
);

const currentUser = computed(() => account.value?.user);
const view = ref<'invitations' | 'templates'>('invitations');
const { busy, message, failed, run } = useRequestFeedback();

async function refreshIdentity() {
  await refreshAccount();
  if (accountError.value) throw accountError.value;
}

function refreshActiveTemplates() {
  const ownerId = currentUser.value?.id;
  if (ownerId) {
    return nuxtApp.runWithContext(() => refreshNuxtData('active-templates-' + ownerId));
  }
}

function logout() {
  return run(async () => {
    await AuthClientService.logout();
    await refreshIdentity();
    view.value = 'invitations';
  });
}
</script>

<template>
  <div class="min-h-screen">
    <header class="flex flex-wrap items-center justify-between gap-3 border-b bg-card/60 px-4 py-4 sm:px-10 lg:px-20">
      <a class="font-serif text-2xl text-foreground no-underline" href="/">
        Ruang<span class="italic text-primary">Undangan</span>
      </a>
      <nav v-if="currentUser" class="flex flex-wrap items-center gap-2">
        <Button
          :variant="view === 'invitations' ? 'default' : 'secondary'"
          size="sm"
          @click="view = 'invitations'"
        >
          <Mail />
          Undangan
        </Button>
        <Button
          v-if="currentUser.admin"
          :variant="view === 'templates' ? 'default' : 'secondary'"
          size="sm"
          @click="view = 'templates'"
        >
          <LayoutTemplate />
          Template
        </Button>
        <Button variant="outline" size="sm" :disabled="busy" @click="logout">
          <LogOut />
          Keluar
        </Button>
      </nav>
    </header>

    <LoginForm
      v-if="!currentUser"
      :account-error="Boolean(accountError)"
      :refresh-account="refreshIdentity"
    />

    <main v-else :key="currentUser.id" class="mx-auto my-8 w-[min(1100px,calc(100%-2rem))] space-y-6 md:my-12">
      <div class="space-y-1">
        <p class="text-xs font-bold uppercase tracking-[0.14em] text-primary">
          {{ currentUser.email }}
        </p>
        <h1 class="font-serif text-4xl text-foreground sm:text-5xl">
          {{ view === 'templates' ? 'Template' : 'Undanganmu' }}
        </h1>
      </div>

      <Alert v-if="message" :variant="failed ? 'destructive' : 'default'">
        <AlertDescription>{{ message }}</AlertDescription>
      </Alert>

      <div v-show="view === 'invitations'">
        <Suspense>
          <InvitationWorkspace :domain="domain" :owner-id="currentUser.id" />
          <template #fallback>
            <p class="text-sm text-muted-foreground">Memuat undangan…</p>
          </template>
        </Suspense>
      </div>

      <div v-if="currentUser.admin" v-show="view === 'templates'">
        <Suspense>
          <TemplateWorkspace :owner-id="currentUser.id" @saved="refreshActiveTemplates" />
          <template #fallback>
            <p class="text-sm text-muted-foreground">Memuat template…</p>
          </template>
        </Suspense>
      </div>
    </main>
  </div>
</template>
