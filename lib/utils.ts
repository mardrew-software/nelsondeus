import { ComponentType } from "react";
import type { HygraphImagesBlock, Item } from "./types";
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
  /** True when the link points at a Hygraph item category. */
  category?: boolean;
}

interface SocialMediaLink {
  label: string;
  to: string;
  Icon: ComponentType<IconProps>;
  weight?: IconProps["weight"];
}

export const LINKS: MenuLink[] = [
  { label: "visuals", to: "/visuals", category: true },
  { label: "music", to: "/music", category: true },
  { label: "videos", to: "/videos", category: true },
  { label: "about", to: "/about" },
  { label: "store", to: "/store" },
  { label: "archive", to: "/archive", category: true },
];

/**
 * The menu links to show: static links always, category links only when the
 * matching category has at least one Hygraph item.
 */
export function availableLinks(items: Item[]): MenuLink[] {
  const categories = new Set(
    items
      .map((item) => (item.category ?? "").trim().toLowerCase())
      .filter(Boolean),
  );

  return LINKS.filter(
    (link) =>
      !link.category ||
      categories.has(link.to.replace(/^\/+/, "").toLowerCase()),
  );
}

const SOCIAL_ICONS: {
  match: RegExp;
  label: string;
  Icon: ComponentType<IconProps>;
}[] = [
    { match: /instagram/i, label: "Follow on Instagram", Icon: InstagramLogoIcon },
    { match: /youtube|youtu\.be/i, label: "Follow on YouTube", Icon: YoutubeLogoIcon },
    { match: /apple/i, label: "Follow on Apple Music", Icon: AppleLogoIcon },
    { match: /deezer/i, label: "Follow on Deezer", Icon: EqualizerIcon },
    { match: /spotify/i, label: "Follow on Spotify", Icon: SpotifyLogoIcon },
    { match: /qobuz/i, label: "Follow on Qobuz", Icon: DiscIcon },
    { match: /bandcamp/i, label: "Follow on Bandcamp", Icon: ParallelogramIcon },
  ];

/**
 * Turns the About `links` field (one social link per line) into renderable
 * social links. The icon is chosen by matching the provider name inside each
 * line (e.g. "instagram"), and the link target is the URL found in that line.
 */
export function parseSocialLinks(
  links?: string[] | string | null,
): SocialMediaLink[] {
  if (!links) return [];

  const lines = Array.isArray(links) ? links : links.split("\n");
  const result: SocialMediaLink[] = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    const provider = SOCIAL_ICONS.find(({ match }) => match.test(line));
    if (!provider) continue;

    const url = line.match(/https?:\/\/\S+/)?.[0] ?? line;
    result.push({
      label: provider.label,
      to: url,
      Icon: provider.Icon,
      weight: "fill",
    });
  }

  return result;
}
