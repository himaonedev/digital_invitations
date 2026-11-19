<script setup lang="ts">
import type { Template } from '../../types/invitations'
import { useRequestFeedback } from '../../composables/useRequestFeedback'

const props = defineProps<{ ownerId: string }>()
const emit = defineEmits<{ saved: [] }>()
const request = useRequestFetch()
const { busy, message, failed, run } = useRequestFeedback()
const { data: managed, error, refresh } = await useAsyncData(
  'admin-templates-' + props.ownerId, () => request<Template[]>('/api/admin/templates'), { default: () => [] },
)
function emptyTemplate(): Template {
  return { id: '', name: '', layout: 'garden', accent: '#52644b', active: true }
}
const templateEditor = ref(emptyTemplate())

function saveTemplate() {
  return run(async () => {
    const id = templateEditor.value.id
    const saved = await $fetch<Template>('/api/admin/templates' + (id ? '/' + id : ''), {
      method: id ? 'PATCH' : 'POST', body: templateEditor.value,
    })
    templateEditor.value = { ...saved }
    await refresh()
    emit('saved')
    message.value = 'Template tersimpan.'
  })
}
</script>

<template>
  <div>
    <p v-if="message || error" class="notice" :class="{ error: failed || error }" role="status">
      {{ message || 'Daftar template belum bisa dimuat.' }}
    </p>
    <div class="workspace">
      <aside class="card stack">
        <button :disabled="busy" @click="templateEditor = emptyTemplate()">Buat template</button>
        <button v-for="item in managed" :key="item.id" class="list-row" :disabled="busy" @click="templateEditor = { ...item }">
          <strong>{{ item.name }}</strong><small>{{ item.active ? 'Aktif' : 'Nonaktif' }}</small>
        </button>
      </aside>
      <section class="card">
        <h2>{{ templateEditor.id ? 'Edit template' : 'Template baru' }}</h2>
        <form class="stack" @submit.prevent="saveTemplate">
          <label>Nama <input v-model.trim="templateEditor.name" required minlength="2" maxlength="80"></label>
          <label>Layout <select v-model="templateEditor.layout"><option value="garden">Kebun</option><option value="classic">Klasik</option></select></label>
          <label>Warna aksen <input v-model="templateEditor.accent" type="color"></label>
          <label class="checkbox"><input v-model="templateEditor.active" type="checkbox"> Tersedia untuk undangan baru</label>
          <button :disabled="busy">Simpan template</button>
        </form>
      </section>
    </div>
  </div>
</template>

