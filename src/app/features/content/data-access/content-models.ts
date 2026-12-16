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

export interface GalleryImage {
  url: string;
  caption: string | null;
}
