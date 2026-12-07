export type Invitation = {
  id: string;
  slug: string;
  names: string;
  photo: string;
  date: string;
  location: string;
  maps: string;
  story: string;
  templateId: string;
  published: boolean;
};

export type Reply = {
  id: string;
  name: string;
  attending: boolean;
  guests: number;
};
