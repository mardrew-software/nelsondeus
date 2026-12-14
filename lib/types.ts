export interface HygraphImage {
  url: string;
  height: number;
  width: number;
}

export interface HygraphImagesBlock {
  images: HygraphImage[];
  cols?: number | null;
}

export interface EventItem {
  id: string;
  name: string;
  description?: string | null;
  date?: string | null;
  category?: string | null;
  place?: string | null;
  images?: HygraphImagesBlock[] | null;
}

export interface Item {
  id: string;
  name: string;
  slug: string;
  embedPlayer?: string | null;
  date?: string | null;
  category?: string | null;
  images?: HygraphImagesBlock[] | null;
  events?: EventItem[] | null;
  description?: { html?: string } | null;
}

export interface AboutEvent {
  id: string;
  name: string;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  category?: string | null;
  place?: string | null;
  link?: string | null;
}

export interface About {
  images?: HygraphImagesBlock[] | null;
  description?: { html?: string } | null;
  events?: AboutEvent[] | null;
  links?: string[] | string | null;
}

export interface SiteData {
  items: Item[];
  abouts: About[];
}

export interface Product {
  name: string;
  slug: string;
  price: number;
  createdAt?: string | null | Date;
  description?: { html?: string } | null;
  images?: HygraphImagesBlock | null;
  embedPlayer?: string | null;
}
