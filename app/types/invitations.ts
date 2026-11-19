export type Account = { id: string; email: string; admin: boolean }
export type Template = { id: string; name: string; layout: string; accent: string; active: boolean }
export type Invitation = { id: string; slug: string; names: string; photo: string; date: string; location: string; maps: string; story: string; templateId: string; published: boolean }
export type Reply = { id: string; name: string; attending: boolean; guests: number }
export type PublicPage = { invitations: Pick<Invitation, 'slug' | 'names' | 'photo' | 'date' | 'location' | 'maps' | 'story'>; templates: Pick<Template, 'layout' | 'accent'> }
export type RsvpInput = { name: string; attending: boolean; guests: number }
