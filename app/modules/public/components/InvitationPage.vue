<script setup lang="ts">
import { MapPin } from 'lucide-vue-next';
import { formatEventDate, resolveInvitationView } from '../../../lib/invitation';
import { Button } from '../../../components/ui/button';
import type { PublicPage } from '../public.types';
import RsvpForm from './RsvpForm.vue';

const props = defineProps<{
  view: Exclude<ReturnType<typeof resolveInvitationView>, { kind: 'dashboard' }>;
}>();

const request = useRequestFetch();
const previewId = computed(() => (props.view.kind === 'preview' ? props.view.id : undefined));
const slug = computed(() => (props.view.kind === 'public' ? props.view.slug : undefined));

const { data: page, error: pageError } = await useAsyncData('invitation-page', () =>
  previewId.value
    ? request<PublicPage>('/api/invitations/' + previewId.value + '/preview')
    : request<PublicPage>('/api/public/' + slug.value),
);

if (pageError.value) setResponseStatus(pageError.value.statusCode || 500);

useSeoMeta({
  title: () => (page.value ? page.value.invitations.names + ' · Undangan Pernikahan' : 'Ruang Undangan'),
  ogTitle: () => page.value?.invitations.names || 'Ruang Undangan',
  ogImage: () => (!previewId.value ? page.value?.invitations.photo || undefined : undefined),
  robots: () => (previewId.value ? 'noindex, nofollow' : undefined),
});

const eventDate = computed(() => formatEventDate(page.value?.invitations.date || ''));
</script>

<template>
  <main
    v-if="page"
    class="min-h-screen bg-[#f8f5ee] pb-12"
    :class="'invitation-' + page.templates.layout"
    :style="{ '--invite-accent': page.templates.accent }"
  >
    <div v-if="previewId" class="bg-accent py-2.5 text-center text-sm font-medium text-accent-foreground">
      Pratinjau undangan
    </div>

    <div class="invite-cover mx-auto max-w-[1100px] p-4 sm:p-10 md:p-14">
      <img
        v-if="page.invitations.photo"
        :src="page.invitations.photo"
        alt="Foto pasangan"
        referrerpolicy="no-referrer"
        class="h-full w-full object-cover"
      >
      <div class="invite-title-bordered px-4 py-10 text-center sm:p-14">
        <p class="text-xs font-bold uppercase tracking-[0.14em] text-primary">
          Undangan pernikahan
        </p>
        <h1 class="my-3 font-serif text-4xl leading-[1.05] text-foreground [overflow-wrap:anywhere] sm:text-6xl">
          {{ page.invitations.names }}
        </h1>
        <p class="text-base text-muted-foreground">{{ eventDate }}</p>
      </div>
    </div>

    <section class="event-bordered mx-auto mt-6 w-[calc(100%-2rem)] max-w-[580px] space-y-3 pt-6 text-center">
      <h2 class="font-serif text-3xl text-foreground">Detail acara</h2>
      <p class="text-base leading-relaxed [overflow-wrap:anywhere]">
        {{ page.invitations.location || 'Lokasi menyusul' }}
      </p>
      <Button
        v-if="page.invitations.maps"
        as="a"
        variant="outline"
        size="sm"
        :href="page.invitations.maps"
        target="_blank"
        rel="noopener noreferrer"
      >
        <MapPin />
        Buka peta
      </Button>
      <p v-if="page.invitations.story" class="whitespace-pre-wrap pt-2 text-base leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
        {{ page.invitations.story }}
      </p>
    </section>

    <RsvpForm v-if="slug" :slug="slug" />
  </main>

  <main v-else class="px-4 py-16 text-center space-y-4">
    <h1 class="font-serif text-3xl text-foreground sm:text-4xl">
      {{
        pageError?.statusCode === 401
          ? 'Masuk untuk melihat pratinjau'
          : pageError?.statusCode && pageError.statusCode >= 500
            ? 'Undangan belum bisa dimuat'
            : 'Undangan tidak ditemukan'
      }}
    </h1>
    <Button v-if="previewId" as="a" variant="outline" href="/">
      Kembali ke dashboard
    </Button>
  </main>
</template>
