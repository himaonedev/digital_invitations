<script setup lang="ts">
import type { Invitation, Reply, Template } from '../../types/invitations'

const props = defineProps<{ choices: Template[]; domain: string; busy: boolean; savedLink: string; replies: Reply[] }>()
const editor = defineModel<Invitation>({ required: true })
const emit = defineEmits<{ save: []; publish: []; copyLink: []; loadReplies: [] }>()
const selectedTemplateMissing = computed(() => editor.value.templateId &&
  !props.choices.some(item => item.id === editor.value.templateId))
</script>

<template>
  <section class="card">
    <h2>{{ editor.id ? 'Edit undangan' : 'Undangan baru' }}</h2>
    <form class="stack" @submit.prevent="emit('save')">
      <label>Nama pasangan <input v-model.trim="editor.names" placeholder="Aldo & Desi" required maxlength="120"></label>
      <label>Alamat undangan <input v-model.trim="editor.slug" placeholder="aldodandesi" required minlength="3" maxlength="50" pattern="[a-z0-9]+(-[a-z0-9]+)*" :readonly="editor.published"><small v-if="editor.slug">{{ editor.slug }}.{{ domain === 'localhost' ? 'undangandigital.com' : domain }}</small></label>
      <label>Template <select v-model="editor.templateId" required>
        <option disabled value="">Pilih template</option>
        <option v-if="selectedTemplateMissing" :value="editor.templateId">Template saat ini</option>
        <option v-for="item in choices" :key="item.id" :value="item.id">{{ item.name }}</option>
      </select></label>
      <label>URL foto pasangan <input v-model.trim="editor.photo" type="url" placeholder="https://"></label>
      <div class="pair">
        <label>Tanggal <input v-model="editor.date" type="date" :required="editor.published"></label>
        <label>Lokasi <input v-model.trim="editor.location" maxlength="300" :required="editor.published"></label>
      </div>
      <label>Link Google Maps <input v-model.trim="editor.maps" type="url" placeholder="https://"></label>
      <label>Cerita pasangan <textarea v-model.trim="editor.story" rows="4" maxlength="3000"></textarea></label>
      <button :disabled="busy">Simpan perubahan</button>
    </form>
    <div v-if="editor.id" class="actions">
      <a :href="'/preview/' + editor.id" target="_blank" rel="noopener">Pratinjau tersimpan</a>
      <button v-if="!editor.published" :disabled="busy" @click="emit('publish')">Publikasikan versi tersimpan</button>
      <template v-else>
        <a :href="savedLink" target="_blank" rel="noopener">Buka link publik</a>
        <button class="secondary" :disabled="busy" @click="emit('copyLink')">Salin link</button>
        <button class="secondary" :disabled="busy" @click="emit('loadReplies')">Lihat RSVP</button>
      </template>
    </div>
    <ul v-if="replies.length"><li v-for="item in replies" :key="item.id">{{ item.name }} · {{ item.attending ? item.guests + ' hadir' : 'Tidak hadir' }}</li></ul>
  </section>
</template>

