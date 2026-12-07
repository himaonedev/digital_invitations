import type { Invitation } from '../invitations/invitation.types';
import type { Template } from '../templates/template.types';

export type PublicPage = {
  invitations: Pick<Invitation, 'slug' | 'names' | 'photo' | 'date' | 'location' | 'maps' | 'story'>;
  templates: Pick<Template, 'layout' | 'accent'>;
};

export type RsvpInput = {
  name: string;
  attending: boolean;
  guests: number;
};
