<script setup lang="ts">
import { Plus } from 'lucide-vue-next';
import { useRequestFeedback } from '../../../composables/useRequestFeedback';
import { publicInvitationLink } from '../../../lib/invitation';
import { Alert, AlertDescription } from '../../../components/ui/alert';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import type { Template } from '../../templates/template.types';
import { InvitationClientService } from '../invitation.service';
import type { Invitation, Reply } from '../invitation.types';
import InvitationEditor from './InvitationEditor.vue';

const props = defineProps<{ domain: string; ownerId: string }>();
const request = useRequestFetch();
const { busy, message, failed, run } = useRequestFeedback();

const { data: items, error: itemsError, refresh: refreshInvitations } = await useAsyncData(
  'invitations-' + props.ownerId,
  () => request<Invitation[]>('/api/invitations'),
  { default: () => [] },
);

const { data: choices, error: templatesError } = await useAsyncData(
  'active-templates-' + props.ownerId,
  () => request<Template[]>('/api/templates'),
  { default: () => [] },
);

const replies = ref<Reply[]>([]);
const editor = ref<Invitation>();

const savedLink = computed(() => {
  const saved = items.value.find((item) => item.id === editor.value?.id);
  const slug = saved?.slug || editor.value?.slug;
  return slug ? publicInvitationLink(slug, props.domain) : '';
});

function edit(item?: Invitation) {
  editor.value = item
    ? { ...item }
    : {
        id: '',
        slug: '',
        names: '',
        photo: '',
        date: '',
        location: '',
        maps: '',
        story: '',
        templateId: choices.value[0]?.id || '',
        published: false,
      };
  replies.value = [];
  message.value = '';
}

function save() {
  return run(async () => {
    const draft = editor.value;
    if (!draft) return;
    editor.value = await InvitationClientService.saveInvitation(draft);
    await refreshInvitations();
    message.value = 'Undangan tersimpan.';
  });
}

function publish() {
  return run(async () => {
    const id = editor.value?.id;
    if (!id) return;
    editor.value = await InvitationClientService.publishInvitation(id);
    await refreshInvitations();
    message.value = 'Undangan sudah terbit. Link bisa dibagikan.';
  });
}

function copyLink() {
  return run(async () => {
    if (!savedLink.value) return;
    await navigator.clipboard.writeText(new URL(savedLink.value, window.location.origin).href);
    message.value = 'Link disalin.';
  });
}

function loadReplies() {
  return run(async () => {
    const id = editor.value?.id;
    if (!id) return;
    replies.value = await InvitationClientService.listRsvps(id);
    if (!replies.value.length) message.value = 'Belum ada RSVP.';
  });
}
</script>

<template>
  <div class="space-y-4">
    <Alert v-if="message || itemsError || templatesError" :variant="failed || itemsError || templatesError ? 'destructive' : 'default'">
      <AlertDescription>
        {{ message || 'Data undangan atau template belum bisa dimuat.' }}
      </AlertDescription>
    </Alert>

    <div class="grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(220px,0.65fr)_minmax(0,1.45fr)]">
      <Card>
        <CardContent class="space-y-2.5 p-4">
          <Button class="w-full" :disabled="busy" @click="edit()">
            <Plus />
            Buat undangan
          </Button>
          <p v-if="!items.length" class="py-2 text-center text-sm text-muted-foreground">
            Belum ada undangan.
          </p>
          <Button
            v-for="item in items"
            :key="item.id"
            variant="outline"
            class="h-auto w-full flex-col items-start gap-1 px-3 py-2.5 text-left"
            :class="item.id === editor?.id ? 'border-primary bg-accent/50' : ''"
            :disabled="busy"
            @click="edit(item)"
          >
            <div class="flex w-full items-center justify-between gap-2">
              <span class="truncate font-medium">{{ item.names }}</span>
              <Badge :variant="item.published ? 'default' : 'secondary'">
                {{ item.published ? 'Terbit' : 'Draf' }}
              </Badge>
            </div>
            <span class="truncate text-xs text-muted-foreground">{{ item.slug }}</span>
          </Button>
        </CardContent>
      </Card>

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
