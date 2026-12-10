import { ComponentType } from "react";
import type { HygraphImagesBlock } from "./types";
import {
  AppleLogoIcon,
  DiscIcon,
  EqualizerIcon,
  InstagramLogoIcon,
  ParallelogramIcon,
  SpotifyLogoIcon,
  YoutubeLogoIcon,
  type IconProps,
} from "@phosphor-icons/react";

export interface FlatImage {
  url: string;
  cols: number;
  height: number;
  width: number;
}

/**
 * Flattens the Hygraph `images` blocks (each with its own `cols`) into a list
 * of images, each carrying the `cols` of its block. Defaults cols to 1.
 */
export function flattenImages(blocks?: unknown): FlatImage[] {
  let list: unknown = blocks;

  if (typeof list === "string") {
    try {
      list = JSON.parse(list);
    } catch {
      return [];
    }
  }

  if (list && typeof list === "object" && !Array.isArray(list)) {
    const record = list as Record<string, unknown>;
    if (Array.isArray(record.blocks)) list = record.blocks;
    else if (Array.isArray(record.items)) list = record.items;
    else if (Array.isArray(record.data)) list = record.data;
    else if (Array.isArray(record.images) || "cols" in record) list = [record];
  }

  if (!Array.isArray(list)) return [];

  const result: FlatImage[] = [];
  for (const block of list as HygraphImagesBlock[]) {
    if (!block || typeof block !== "object") continue;
    const cols = block.cols && block.cols > 0 ? block.cols : 1;
    for (const img of block.images ?? []) {
      if (img?.url) {
        result.push({ url: img.url, cols, height: img.height, width: img.width });
      }
    }
  }
  return result;
}

/**
 * Renders the `description.raw` rich text from Hygraph into HTML.
 * Handles the common Slate/Portable-Text-like structure Hygraph returns.
 */
export function renderRawToHtml(raw?: unknown): string {
  if (!raw) return "";
  if (typeof raw === "string") return raw;
  const data = raw as { children?: RawNode[] };
  if (!data.children) return "";
  return data.children.map(renderNode).join("");
}

interface RawNode {
  type?: string;
  text?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  children?: RawNode[];
}

function renderNode(node: RawNode): string {
  const type = node.type;
  if (type === "heading-one") return `<h1>${node.children?.map(renderNode).join("") ?? ""}</h1>`;
  if (type === "heading-two") return `<h2>${node.children?.map(renderNode).join("") ?? ""}</h2>`;
  if (type === "heading-three") return `<h3>${node.children?.map(renderNode).join("") ?? ""}</h3>`;
  if (type === "bulleted-list") return `<ul>${node.children?.map(renderNode).join("") ?? ""}</ul>`;
  if (type === "numbered-list") return `<ol>${node.children?.map(renderNode).join("") ?? ""}</ol>`;
  if (type === "list-item") return `<li>${node.children?.map(renderNode).join("") ?? ""}</li>`;
  if (type === "link") return `<a>${node.children?.map(renderNode).join("") ?? ""}</a>`;
  if (type === "paragraph") return `<p>${node.children?.map(renderNode).join("") ?? ""}</p>`;

  if (node.text != null) {
    let text = node.text;
    if (node.bold) text = `<strong>${text}</strong>`;
    if (node.italic) text = `<em>${text}</em>`;
    if (node.underline) text = `<u>${text}</u>`;
    return text;
  }
  return node.children?.map(renderNode).join("") ?? "";
}

export function formatDate(date?: string | null): string {
  if (!date) return "";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

interface MenuLink {
  label: string;
  to: string;
}

interface SocialMediaLink {
  label: string;
  to: string;
  Icon: ComponentType<IconProps>;
  weight?: IconProps["weight"];
}

export const LINKS: MenuLink[] = [
  { label: "visuals", to: "/visuals" },
  { label: "music", to: "/music" },
  { label: "about", to: "/about" },
  { label: "store", to: "/store" },
];

export const SOCIAL_MEDIA_LINKS: SocialMediaLink[] = [
  {
    label: "Follow on Instagram",
    to: "https://www.instagram.com/_nelson_deus",
    Icon: InstagramLogoIcon,
    weight: "fill",
  },
  {
    label: "Follow on YouTube",
    to: "https://www.instagram.com/_nelson_deus",
    Icon: YoutubeLogoIcon,
    weight: "fill",
  },
  {
    label: "Follow on Apple Music",
    to: "https://www.instagram.com/_nelson_deus",
    Icon: AppleLogoIcon,
    weight: "fill",
  },
  {
    label: "Follow on Deezer",
    to: "https://www.instagram.com/_nelson_deus",
    Icon: EqualizerIcon,
    weight: "fill",
  },
  {
    label: "Follow on Spotify",
    to: "https://www.instagram.com/_nelson_deus",
    Icon: SpotifyLogoIcon,
    weight: "fill",
  },
  {
    label: "Follow on Qobuz",
    to: "https://www.instagram.com/_nelson_deus",
    Icon: DiscIcon,
    weight: "fill",
  },
  {
    label: "Follow on Bandcamp",
    to: "https://www.instagram.com/_nelson_deus",
    Icon: ParallelogramIcon,
    weight: "fill",
  },
];
