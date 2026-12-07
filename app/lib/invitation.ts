import type { RsvpInput } from '../modules/public/public.types';

export function resolveInvitationView(address: Pick<URL, 'hostname' | 'pathname'>, domain: string) {
  const suffix = '.' + domain;
  if (address.hostname.endsWith(suffix)) {
    return { kind: 'public', slug: address.hostname.slice(0, -suffix.length) } as const;
  }

  const slug = address.pathname.match(/^\/i\/([a-z0-9-]+)\/?$/)?.[1];
  if (slug) return { kind: 'public', slug } as const;

  const id = address.pathname.match(/^\/preview\/([a-f0-9-]+)\/?$/)?.[1];
  if (id) return { kind: 'preview', id } as const;

  return { kind: 'dashboard' } as const;
}

export function publicInvitationLink(slug: string, domain: string) {
  return domain === 'localhost' ? '/i/' + slug : 'https://' + slug + '.' + domain;
}

export function formatEventDate(date: string) {
  if (!date) return 'Tanggal menyusul';
  const formatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeZone: 'UTC' });
  return formatter.format(new Date(date + 'T00:00:00Z'));
}

export function buildRsvpPayload(input: RsvpInput): RsvpInput {
  return { ...input, guests: input.attending ? input.guests : 1 };
}
