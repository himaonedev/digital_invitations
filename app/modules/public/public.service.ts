import { buildRsvpPayload } from '../../lib/invitation';
import type { RsvpInput } from './public.types';

export class PublicClientService {
  static async submitRsvp(slug: string, input: RsvpInput) {
    return await $fetch('/api/public/' + slug + '/rsvps', {
      method: 'POST',
      body: buildRsvpPayload(input),
    });
  }
}
