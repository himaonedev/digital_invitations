<script setup lang="ts">
import { useRequestFeedback } from '../../../composables/useRequestFeedback';
import { Alert, AlertDescription } from '../../../components/ui/alert';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { AuthClientService } from '../auth.service';

const props = defineProps<{
  accountError: boolean;
  refreshAccount: () => Promise<void>;
}>();

const form = reactive({ email: '', password: '' });
const registering = ref(false);
const { busy, message, failed, run } = useRequestFeedback();

function authenticate() {
  return run(async () => {
    await AuthClientService.authenticate(registering.value ? 'register' : 'login', form);
    form.password = '';
    await props.refreshAccount();
  });
}
</script>

<template>
  <main class="mx-auto my-10 grid w-[min(1100px,calc(100%-2rem))] grid-cols-1 items-center gap-8 md:my-20 md:grid-cols-[1.3fr_1fr] md:gap-16">
    <div class="space-y-4">
      <p class="text-xs font-bold uppercase tracking-[0.14em] text-primary">
        Undangan digital
      </p>
      <h1 class="font-serif text-4xl leading-[1.05] text-foreground sm:text-5xl lg:text-6xl">
        Satu tautan untuk hari bahagiamu.
      </h1>
      <p class="max-w-[38ch] text-base leading-relaxed text-muted-foreground">
        Pilih template, isi detail pernikahan, dan bagikan alamat undangan untuk menerima RSVP.
      </p>
    </div>

    <Card>
      <CardHeader>
        <CardTitle class="text-2xl">
          {{ registering ? 'Buat akun' : 'Masuk' }}
        </CardTitle>
        <CardDescription>
          {{ registering ? 'Daftar untuk mulai membuat undangan digital.' : 'Masuk ke dashboard undanganmu.' }}
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-4">
        <form class="space-y-4" @submit.prevent="authenticate">
          <div class="space-y-2">
            <Label for="auth-email">Email</Label>
            <Input
              id="auth-email"
              v-model.trim="form.email"
              type="email"
              autocomplete="email"
              placeholder="nama@contoh.com"
              required
            />
          </div>
          <div class="space-y-2">
            <Label for="auth-password">Kata sandi</Label>
            <Input
              id="auth-password"
              v-model="form.password"
              type="password"
              :autocomplete="registering ? 'new-password' : 'current-password'"
              minlength="8"
              maxlength="128"
              required
            />
          </div>
          <Button type="submit" class="w-full" :disabled="busy">
            {{ registering ? 'Daftar' : 'Masuk' }}
          </Button>
        </form>

        <Button
          type="button"
          variant="link"
          class="h-auto p-0 text-sm"
          @click="registering = !registering; message = ''"
        >
          {{ registering ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar' }}
        </Button>

        <Alert v-if="message || accountError" :variant="failed || accountError ? 'destructive' : 'default'">
          <AlertDescription>
            {{ message || 'API belum terhubung.' }}
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  </main>
</template>
