<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '../../../lib/utils';

const modelValue = defineModel<string | boolean | number>();
const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <select
    v-model="modelValue"
    :class="cn(
      'flex h-9 w-full rounded-md border border-input bg-background/60 px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
      props.class,
    )"
  >
    <slot />
  </select>
</template>
