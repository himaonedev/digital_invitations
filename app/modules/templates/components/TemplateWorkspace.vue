<script setup lang="ts">
import { Plus } from 'lucide-vue-next';
import { useRequestFeedback } from '../../../composables/useRequestFeedback';
import { Alert, AlertDescription } from '../../../components/ui/alert';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Checkbox } from '../../../components/ui/checkbox';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select } from '../../../components/ui/select';
import { TemplateClientService } from '../template.service';
import type { Template } from '../template.types';

const props = defineProps<{ ownerId: string }>();
const emit = defineEmits<{ saved: [] }>();
const request = useRequestFetch();
const { busy, message, failed, run } = useRequestFeedback();

const { data: managed, error, refresh } = await useAsyncData(
  'admin-templates-' + props.ownerId,
  () => request<Template[]>('/api/admin/templates'),
  { default: () => [] },
);

function emptyTemplate(): Template {
  return { id: '', name: '', layout: 'garden', accent: '#52644b', active: true };
}

const templateEditor = ref<Template>(emptyTemplate());

function saveTemplate() {
  return run(async () => {
    const saved = await TemplateClientService.saveAdminTemplate(templateEditor.value);
    templateEditor.value = { ...saved };
    await refresh();
    emit('saved');
    message.value = 'Template tersimpan.';
  });
}
</script>

<template>
  <div class="space-y-4">
    <Alert v-if="message || error" :variant="failed || error ? 'destructive' : 'default'">
      <AlertDescription>
        {{ message || 'Daftar template belum bisa dimuat.' }}
      </AlertDescription>
    </Alert>

    <div class="grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(220px,0.65fr)_minmax(0,1.45fr)]">
      <Card>
        <CardContent class="space-y-2 p-4">
          <Button class="w-full" :disabled="busy" @click="templateEditor = emptyTemplate()">
            <Plus />
            Buat template
          </Button>
          <Button
            v-for="item in managed"
            :key="item.id"
            variant="outline"
            class="h-auto w-full flex-col items-start gap-1 px-3 py-2.5 text-left"
            :class="item.id === templateEditor.id ? 'border-primary bg-accent/50' : ''"
            :disabled="busy"
            @click="templateEditor = { ...item }"
          >
            <div class="flex w-full items-center justify-between gap-2">
              <span class="font-medium">{{ item.name }}</span>
              <Badge :variant="item.active ? 'default' : 'secondary'">
                {{ item.active ? 'Aktif' : 'Nonaktif' }}
              </Badge>
            </div>
            <span class="text-xs text-muted-foreground">{{ item.layout }} · {{ item.accent }}</span>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="text-2xl">
            {{ templateEditor.id ? 'Edit template' : 'Template baru' }}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form class="space-y-4" @submit.prevent="saveTemplate">
            <div class="space-y-2">
              <Label for="tpl-name">Nama</Label>
              <Input
                id="tpl-name"
                v-model.trim="templateEditor.name"
                required
                minlength="2"
                maxlength="80"
              />
            </div>

            <div class="space-y-2">
              <Label for="tpl-layout">Layout</Label>
              <Select id="tpl-layout" v-model="templateEditor.layout">
                <option value="garden">Kebun</option>
                <option value="classic">Klasik</option>
              </Select>
            </div>

            <div class="space-y-2">
              <Label for="tpl-accent">Warna aksen</Label>
              <Input
                id="tpl-accent"
                v-model="templateEditor.accent"
                type="color"
                class="h-11 p-1"
              />
            </div>

            <div class="flex items-center gap-2.5 pt-1">
              <Checkbox id="tpl-active" v-model="templateEditor.active" />
              <Label for="tpl-active" class="cursor-pointer font-normal">
                Tersedia untuk undangan baru
              </Label>
            </div>

            <Button type="submit" :disabled="busy">
              Simpan template
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
