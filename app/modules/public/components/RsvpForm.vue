<script setup lang="ts">
import { useRequestFeedback } from '../../../composables/useRequestFeedback';
import { Alert, AlertDescription } from '../../../components/ui/alert';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select } from '../../../components/ui/select';
import { PublicClientService } from '../public.service';
import type { RsvpInput } from '../public.types';

const props = defineProps<{ slug: string }>();
const rsvp = reactive<RsvpInput>({ name: '', attending: true, guests: 1 });
const { busy, message, failed, run } = useRequestFeedback();

function sendReply() {
  return run(async () => {
    await PublicClientService.submitRsvp(props.slug, rsvp);
    message.value = 'Terima kasih. Konfirmasimu sudah diterima.';
    rsvp.name = '';
  });
}
</script>

<template>
  <section class="event-bordered mx-auto mt-8 w-[calc(100%-2rem)] max-w-[580px] pt-6">
    <Card class="mx-auto max-w-[380px] text-left">
      <CardHeader>
        <CardTitle class="text-center text-2xl">Konfirmasi kehadiran</CardTitle>
      </CardHeader>
      <CardContent class="space-y-4">
        <form class="space-y-4" @submit.prevent="sendReply">
          <div class="space-y-2">
            <Label for="rsvp-name">Nama</Label>
            <Input
              id="rsvp-name"
              v-model="rsvp.name"
              required
              maxlength="100"
              autocomplete="name"
            />
          </div>

          <div class="space-y-2">
            <Label for="rsvp-attending">Kehadiran</Label>
            <Select id="rsvp-attending" v-model="rsvp.attending">
              <option :value="true">Hadir</option>
              <option :value="false">Tidak hadir</option>
            </Select>
          </div>

          <div v-if="rsvp.attending" class="space-y-2">
            <Label for="rsvp-guests">Jumlah tamu</Label>
            <Input
              id="rsvp-guests"
              v-model.number="rsvp.guests"
              type="number"
              min="1"
              max="10"
              required
            />
          </div>

          <Button type="submit" class="w-full" :disabled="busy">
            Kirim RSVP
          </Button>
        </form>

        <Alert v-if="message" :variant="failed ? 'destructive' : 'default'">
          <AlertDescription>{{ message }}</AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  </section>
</template>
