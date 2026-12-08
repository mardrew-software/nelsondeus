import type { HygraphImagesBlock, Item } from "../lib/types";

import { useState } from "react";
import ItemModal from "./ItemModal";

interface ItemGridProps {
  items: Item[];
}

function parseYouTubeId(url: string): string | null {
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

/** Accepts a watch/short/embed URL, or a full <iframe> snippet, and returns a usable embed URL. */
function resolveEmbedUrl(raw?: string | null): string | null {
  if (!raw) return null;

  let value = raw.trim();
  if (!value) return null;

  const iframeSrc = value.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i);
  if (iframeSrc) value = iframeSrc[1].trim();

  const youtubeId = parseYouTubeId(value);
  if (youtubeId) return `https://www.youtube.com/embed/${youtubeId}`;

  return value;
}

function EmbedPlayerTile({
  src,
  title,
}: {
  src: string;
  title: string;
}) {
  const isYouTube = src.includes("youtube.com/embed");

  return (
    <div className="aspect-square w-full overflow-hidden bg-black/5">
      <iframe
        src={src}
        title={title}
        loading="lazy"
        className="h-full w-full border-0"
        allow={
          isYouTube
            ? "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            : "encrypted-media"
        }
        allowFullScreen={isYouTube}
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}

function ImageTile({
  url,
  square = false,
}: {
  url: string;
  square?: boolean;
}) {
  return (
    <div
      className={`overflow-hidden ${square ? "aspect-square w-full" : ""}`}
    >
      <img
        src={url}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
      />
    </div>
  );
}

function BlockGrid({
  block,
  embedUrl,
  embedTitle,
}: {
  block: HygraphImagesBlock;
  embedUrl?: string;
  embedTitle: string;
}) {
  const images = block.images ?? [];
  const hasEmbed = Boolean(embedUrl);
  const totalCells = images.length + (hasEmbed ? 1 : 0);

  const baseCols = block.cols && block.cols > 0 ? block.cols : 1;
  const cols = hasEmbed ? Math.max(baseCols, Math.min(totalCells, 2)) : baseCols;

  return (
    <div
      className="grid gap-1 md:gap-2"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {embedUrl && <EmbedPlayerTile src={embedUrl} title={embedTitle} />}
      {images.map((img, i) => (
        <ImageTile key={i} url={img.url} square={hasEmbed} />
      ))}
    </div>
  );
}

function normalizeBlocks(images: Item["images"]): HygraphImagesBlock[] {
  if (!images) return [];
  if (Array.isArray(images)) return images;
  return [images];
}

export default function ItemGrid({ items }: ItemGridProps) {
  const [activeItem, setActiveItem] = useState<Item | null>(null);

  if (items.length === 0) {
    return (
      <div className="px-6 py-20 text-center text-ink/60">
        No items yet.
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-12 px-4 py-8 md:px-10 md:py-12">
        {items.sort((a, b) => (b.date ? new Date(b.date).getTime() : 0) - (a.date ? new Date(a.date).getTime() : 0)).map((item) => {
          const blocks = normalizeBlocks(item.images);
          const embedUrl = resolveEmbedUrl(item.embedPlayer) ?? undefined;

          return (
            <article key={item.id} className="group flex flex-col gap-2">
              <div className="grid grid-cols-[15%_1fr] gap-6 items-start">
                <div className="items-end text-right text-xs flex flex-col gap-1">
                  <span className="font-semibold">
                    {item.name}
                  </span>
                  {item.date && (
                    <p className="lowercase text-xs text-ink/60">
                      {new Date(item.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                      })}
                    </p>
                  )}
                  {item.description?.html && (
                    <div
                      className="flex flex-col gap-1 prose prose-sm max-w-none text-ink/80"
                      dangerouslySetInnerHTML={{ __html: item.description.html }}
                    />
                  )}
                </div>
                <div className="flex flex-col gap-1 md:gap-2">
                  {blocks.length > 0 ? (
                    blocks.map((block, i) => (
                      <BlockGrid
                        key={i}
                        block={block}
                        embedUrl={i === 0 ? embedUrl : undefined}
                        embedTitle={item.name}
                      />
                    ))
                  ) : (
                    embedUrl && (
                      <div
                        className="grid gap-1 md:gap-2"
                        style={{ gridTemplateColumns: "repeat(1, minmax(0, 1fr))" }}
                      >
                        <EmbedPlayerTile src={embedUrl} title={item.name} />
                      </div>
                    )
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <ItemModal item={activeItem} onClose={() => setActiveItem(null)} />
    </>
  );
}