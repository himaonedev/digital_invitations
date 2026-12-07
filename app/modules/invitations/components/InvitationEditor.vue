<script setup lang="ts">
import { Copy, ExternalLink, Eye, Send, Users } from 'lucide-vue-next';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select } from '../../../components/ui/select';
import { Separator } from '../../../components/ui/separator';
import { Textarea } from '../../../components/ui/textarea';
import type { Template } from '../../templates/template.types';
import type { Invitation, Reply } from '../invitation.types';

const props = defineProps<{
  choices: Template[];
  domain: string;
  busy: boolean;
  savedLink: string;
  replies: Reply[];
}>();

const editor = defineModel<Invitation>({ required: true });
const emit = defineEmits<{ save: []; publish: []; copyLink: []; loadReplies: [] }>();

const selectedTemplateMissing = computed(
  () => editor.value.templateId && !props.choices.some((item) => item.id === editor.value.templateId),
);
</script>

<template>
  <Card>
    <CardHeader class="flex flex-row items-center justify-between gap-4">
      <CardTitle class="text-2xl">
        {{ editor.id ? 'Edit undangan' : 'Undangan baru' }}
      </CardTitle>
      <Badge v-if="editor.id" :variant="editor.published ? 'default' : 'secondary'">
        {{ editor.published ? 'Terbit' : 'Draf' }}
      </Badge>
    </CardHeader>

    <CardContent class="space-y-6">
      <form class="space-y-4" @submit.prevent="emit('save')">
        <div class="space-y-2">
          <Label for="inv-names">Nama pasangan</Label>
          <Input
            id="inv-names"
            v-model.trim="editor.names"
            placeholder="Aldo & Desi"
            required
            maxlength="120"
          />
        </div>

        <div class="space-y-2">
          <Label for="inv-slug">Alamat undangan</Label>
          <Input
            id="inv-slug"
            v-model.trim="editor.slug"
            placeholder="aldodandesi"
            required
            minlength="3"
            maxlength="50"
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            :readonly="editor.published"
          />
          <p v-if="editor.slug" class="text-xs text-muted-foreground">
            {{ editor.slug }}.{{ domain === 'localhost' ? 'undangandigital.com' : domain }}
          </p>
        </div>

        <div class="space-y-2">
          <Label for="inv-template">Template</Label>
          <Select id="inv-template" v-model="editor.templateId" required>
            <option disabled value="">Pilih template</option>
            <option v-if="selectedTemplateMissing" :value="editor.templateId">Template saat ini</option>
            <option v-for="item in choices" :key="item.id" :value="item.id">
              {{ item.name }}
            </option>
          </Select>
        </div>

        <div class="space-y-2">
          <Label for="inv-photo">URL foto pasangan</Label>
          <Input
            id="inv-photo"
            v-model.trim="editor.photo"
            type="url"
            placeholder="https://"
          />
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div class="space-y-2">
            <Label for="inv-date">Tanggal</Label>
            <Input
              id="inv-date"
              v-model="editor.date"
              type="date"
              :required="editor.published"
            />
          </div>
          <div class="space-y-2">
            <Label for="inv-location">Lokasi</Label>
            <Input
              id="inv-location"
              v-model.trim="editor.location"
              maxlength="300"
              :required="editor.published"
            />
          </div>
        </div>

        <div class="space-y-2">
          <Label for="inv-maps">Link Google Maps</Label>
          <Input
            id="inv-maps"
            v-model.trim="editor.maps"
            type="url"
            placeholder="https://"
          />
        </div>

        <div class="space-y-2">
          <Label for="inv-story">Cerita pasangan</Label>
          <Textarea
            id="inv-story"
            v-model.trim="editor.story"
            rows="4"
            maxlength="3000"
          />
        </div>

        <Button type="submit" :disabled="busy">
          Simpan perubahan
        </Button>
      </form>

      <template v-if="editor.id">
        <Separator />
        <div class="flex flex-wrap items-center gap-2.5">
          <Button as="a" variant="outline" :href="'/preview/' + editor.id" target="_blank" rel="noopener">
            <Eye />
            Pratinjau tersimpan
          </Button>
          <Button v-if="!editor.published" :disabled="busy" @click="emit('publish')">
            <Send />
            Publikasikan versi tersimpan
          </Button>
          <template v-else>
            <Button as="a" variant="outline" :href="savedLink" target="_blank" rel="noopener">
              <ExternalLink />
              Buka link publik
            </Button>
            <Button variant="secondary" :disabled="busy" @click="emit('copyLink')">
              <Copy />
              Salin link
            </Button>
            <Button variant="secondary" :disabled="busy" @click="emit('loadReplies')">
              <Users />
              Lihat RSVP
            </Button>
          </template>
        </div>
      </template>

      <div v-if="replies.length" class="space-y-2 rounded-lg border bg-muted/40 p-4">
        <h4 class="text-sm font-semibold">Daftar RSVP ({{ replies.length }})</h4>
        <ul class="space-y-1.5 text-sm">
          <li v-for="item in replies" :key="item.id" class="flex items-center justify-between gap-2">
            <span>{{ item.name }}</span>
            <Badge :variant="item.attending ? 'default' : 'secondary'">
              {{ item.attending ? item.guests + ' hadir' : 'Tidak hadir' }}
            </Badge>
          </li>
        </ul>
      </div>
    </CardContent>
  </Card>
</template>
