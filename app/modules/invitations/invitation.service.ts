import type { Invitation, Reply } from './invitation.types';

export class InvitationClientService {
  static async saveInvitation(draft: Invitation) {
    const id = draft.id;
    return await $fetch<Invitation>('/api/invitations' + (id ? '/' + id : ''), {
      method: id ? 'PATCH' : 'POST',
      body: draft,
    });
  }

  static async publishInvitation(id: string) {
    return await $fetch<Invitation>('/api/invitations/' + id + '/publish', {
      method: 'POST',
    });
  }

  static async listRsvps(id: string) {
    return await $fetch<Reply[]>('/api/invitations/' + id + '/rsvps');
  }
}
