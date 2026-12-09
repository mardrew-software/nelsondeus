export type EmbedProvider = "youtube" | "bandcamp" | "generic";

export interface ResolvedEmbed {
  url: string;
  provider: EmbedProvider;
  /** Explicit height in px, parsed from an iframe snippet when present. */
  height?: number;
}

export function parseYouTubeId(url: string): string | null {
  if (!/youtube\.com|youtu\.be/.test(url)) return null;

  const patterns = [
    /[?&]v=([\w-]{11})/,
    /youtu\.be\/([\w-]{11})/,
    /youtube\.com\/embed\/([\w-]{11})/,
    /youtube\.com\/shorts\/([\w-]{11})/,
    /youtube\.com\/live\/([\w-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

function parseHeight(value: string): number | undefined {
  const match =
    value.match(/height:\s*(\d+)px/i) ?? value.match(/\sheight=["']?(\d+)/i);
  if (!match) return undefined;
  const height = Number(match[1]);
  return Number.isFinite(height) && height > 0 ? height : undefined;
}

/** Accepts a watch/short/embed URL, a Bandcamp embed URL, or a full <iframe> snippet. */
export function resolveEmbed(raw?: string | null): ResolvedEmbed | null {
  if (!raw) return null;

  const original = raw.trim();
  if (!original) return null;

  let value = original;
  const iframeSrc = original.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i);
  if (iframeSrc) value = iframeSrc[1].trim();

  const height = parseHeight(original);

  const youtubeId = parseYouTubeId(value);
  if (youtubeId) {
    return {
      url: `https://www.youtube.com/embed/${youtubeId}`,
      provider: "youtube",
    };
  }

  if (/bandcamp\.com/i.test(value)) {
    return { url: value, provider: "bandcamp", height };
  }

  return { url: value, provider: "generic", height };
}
