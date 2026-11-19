<script setup lang="ts">
import type { PublicPage } from '../../types/invitations'
import { formatEventDate, resolveInvitationView } from '../../utils/invitation'
import RsvpForm from './RsvpForm.vue'

const props = defineProps<{ view: Exclude<ReturnType<typeof resolveInvitationView>, { kind: 'dashboard' }> }>()
const request = useRequestFetch()
const previewId = computed(() => props.view.kind === 'preview' ? props.view.id : undefined)
const slug = computed(() => props.view.kind === 'public' ? props.view.slug : undefined)
const { data: page, error: pageError } = await useAsyncData('invitation-page', () =>
  previewId.value
    ? request<PublicPage>('/api/invitations/' + previewId.value + '/preview')
    : request<PublicPage>('/api/public/' + slug.value),
)
if (pageError.value) setResponseStatus(pageError.value.statusCode || 500)

useSeoMeta({
  title: () => page.value ? page.value.invitations.names + ' · Undangan Pernikahan' : 'Ruang Undangan',
  ogTitle: () => page.value?.invitations.names || 'Ruang Undangan',
  ogImage: () => !previewId.value ? page.value?.invitations.photo || undefined : undefined,
  robots: () => previewId.value ? 'noindex, nofollow' : undefined,
})

const eventDate = computed(() => formatEventDate(page.value?.invitations.date || ''))
</script>

<template>
  <main v-if="page" class="invitation" :class="page.templates.layout" :style="{ '--accent': page.templates.accent }">
    <div v-if="previewId" class="preview-banner">Pratinjau undangan</div>
    <div class="invite-cover">
      <img v-if="page.invitations.photo" :src="page.invitations.photo" alt="Foto pasangan" referrerpolicy="no-referrer">
      <div class="invite-title">
        <p class="eyebrow">Undangan pernikahan</p>
        <h1>{{ page.invitations.names }}</h1>
        <p>{{ eventDate }}</p>
      </div>
    </div>
    <section class="event">
      <h2>Detail acara</h2>
      <p>{{ page.invitations.location || 'Lokasi menyusul' }}</p>
      <a v-if="page.invitations.maps" :href="page.invitations.maps" target="_blank" rel="noopener noreferrer">Buka peta</a>
      <p v-if="page.invitations.story" class="story">{{ page.invitations.story }}</p>
    </section>
    <RsvpForm v-if="slug" :slug="slug" />
  </main>
  <main v-else class="empty-page">
    <h1>{{ pageError?.statusCode === 401 ? 'Masuk untuk melihat pratinjau' : pageError?.statusCode && pageError.statusCode >= 500 ? 'Undangan belum bisa dimuat' : 'Undangan tidak ditemukan' }}</h1>
    <a v-if="previewId" href="/">Kembali ke dashboard</a>
  </main>
</template>

