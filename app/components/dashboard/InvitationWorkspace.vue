<script setup lang="ts">
import type { Invitation, Reply, Template } from '../../types/invitations'
import { useRequestFeedback } from '../../composables/useRequestFeedback'
import { publicInvitationLink } from '../../utils/invitation'
import InvitationEditor from './InvitationEditor.vue'

const props = defineProps<{ domain: string; ownerId: string }>()
const request = useRequestFetch()
const { busy, message, failed, run } = useRequestFeedback()
const { data: items, error: itemsError, refresh: refreshInvitations } = await useAsyncData(
  'invitations-' + props.ownerId, () => request<Invitation[]>('/api/invitations'), { default: () => [] },
)
const { data: choices, error: templatesError } = await useAsyncData(
  'active-templates-' + props.ownerId, () => request<Template[]>('/api/templates'), { default: () => [] },
)
const replies = ref<Reply[]>([])
const editor = ref<Invitation>()
const savedLink = computed(() => {
  const saved = items.value.find(item => item.id === editor.value?.id)
  const slug = saved?.slug || editor.value?.slug
  return slug ? publicInvitationLink(slug, props.domain) : ''
})

function edit(item?: Invitation) {
  editor.value = item ? { ...item } : {
    id: '', slug: '', names: '', photo: '', date: '', location: '', maps: '', story: '',
    templateId: choices.value[0]?.id || '', published: false,
  }
  replies.value = []
  message.value = ''
}

function save() {
  return run(async () => {
    const draft = editor.value
    if (!draft) return
    const id = draft.id
    const row = await $fetch<Invitation>('/api/invitations' + (id ? '/' + id : ''), {
      method: id ? 'PATCH' : 'POST', body: draft,
    })
    editor.value = row
    await refreshInvitations()
    message.value = 'Undangan tersimpan.'
  })
}
function publish() {
  return run(async () => {
    const id = editor.value?.id
    if (!id) return
    editor.value = await $fetch<Invitation>('/api/invitations/' + id + '/publish', { method: 'POST' })
    await refreshInvitations()
    message.value = 'Undangan sudah terbit. Link bisa dibagikan.'
  })
}
function copyLink() {
  return run(async () => {
    if (!savedLink.value) return
    await navigator.clipboard.writeText(new URL(savedLink.value, window.location.origin).href)
    message.value = 'Link disalin.'
  })
}
function loadReplies() {
  return run(async () => {
    const id = editor.value?.id
    if (!id) return
    replies.value = await $fetch<Reply[]>('/api/invitations/' + id + '/rsvps')
    if (!replies.value.length) message.value = 'Belum ada RSVP.'
  })
}
</script>

<template>
  <div>
    <p v-if="message || itemsError || templatesError" class="notice" :class="{ error: failed || itemsError || templatesError }" role="status">
      {{ message || 'Data undangan atau template belum bisa dimuat.' }}
    </p>
    <div class="workspace">
      <aside class="card stack">
        <button :disabled="busy" @click="edit()">Buat undangan</button>
        <p v-if="!items.length">Belum ada undangan.</p>
        <button v-for="item in items" :key="item.id" class="list-row" :disabled="busy" :aria-current="item.id === editor?.id ? 'true' : undefined" @click="edit(item)">
          <strong>{{ item.names }}</strong><small>{{ item.published ? 'Terbit' : 'Draf' }} · {{ item.slug }}</small>
        </button>
      </aside>
      <InvitationEditor
        v-if="editor"
        v-model="editor"
        :choices="choices"
        :domain="domain"
        :busy="busy"
        :saved-link="savedLink"
        :replies="replies"
        @save="save"
        @publish="publish"
        @copy-link="copyLink"
        @load-replies="loadReplies"
      />
    </div>
  </div>
</template>

