export interface PageLink {
  slug: string;
  title: string;
}

export interface PageContent {
  slug: string;
  title: string;
  summary: string | null;
  content: string;
  updatedAt: string;
}

export type ContactTopic = 'feedback' | 'order' | 'event' | 'wholesale' | 'other';

export interface ContactRequest {
  name: string;
  phone: string;
  email: string;
  topic: ContactTopic;
  message: string;
}

export interface GalleryImage {
  url: string;
  caption: string | null;
}
