import type { HygraphImagesBlock, Item } from "../lib/types";
import EmbedPlayerTile from "./EmbedPlayerTile";
import { useEffect, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CaretLeft, CaretRight, XIcon } from "@phosphor-icons/react";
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



function ImageTile({ url, onClick }: { url: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="block w-full cursor-zoom-in overflow-hidden"
    >
      <img
        src={url}
        alt=""
        loading="lazy"
        className="block h-auto w-full hover:transition-transform hover:duration-500 group-hover:scale-[1.02]"
      />
    </button>
  );
}

function BlockGrid({
  block,
  embedUrl,
  embedTitle,
  imageStart,
  onImageClick,
}: {
  block: HygraphImagesBlock;
  embedUrl?: string;
  embedTitle: string;
  imageStart: number;
  onImageClick: (index: number) => void;
}) {
  const images = block.images ?? [];
  const hasEmbed = Boolean(embedUrl);
  const totalCells = images.length + (hasEmbed ? 1 : 0);

  const baseCols = block.cols && block.cols > 0 ? block.cols : 1;
  const cols = hasEmbed ? Math.max(baseCols, Math.min(totalCells, 2)) : baseCols;

  return (
    <div
      className="columns-1 gap-2 sm:[column-count:var(--cols)]"
      style={{ "--cols": cols } as CSSProperties}
    >
      {embedUrl && (
        <div className="mb-2 break-inside-avoid">
          <EmbedPlayerTile src={embedUrl} title={embedTitle} />
        </div>
      )}
      {images.map((img, i) => (
        <div key={i} className="mb-2 break-inside-avoid">
          <ImageTile
            url={img.url}
            onClick={() => onImageClick(imageStart + i)}
          />
        </div>
      ))}
    </div>
  );
}

function Lightbox({
  images,
  index,
  onIndex,
  onClose,
}: {
  images: string[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}) {
  const count = images.length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && count > 1) onIndex((index + 1) % count);
      else if (e.key === "ArrowLeft" && count > 1)
        onIndex((index - 1 + count) % count);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, count, onIndex, onClose]);

  const go = (delta: number) => {
    if (count < 2) return;
    onIndex((index + delta + count) % count);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      {count > 1 && (
        <button
          type="button"
          aria-label="Previous image"
          onClick={(e) => {
            e.stopPropagation();
            go(-1);
          }}
          className="absolute left-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <CaretLeft size={24} weight="bold" />
        </button>
      )}

      <motion.img
        key={index}
        src={images[index]}
        alt=""
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] max-w-[90vw] object-contain"
      />

      {count > 1 && (
        <button
          type="button"
          aria-label="Next image"
          onClick={(e) => {
            e.stopPropagation();
            go(1);
          }}
          className="absolute right-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <CaretRight size={24} weight="bold" />
        </button>
      )}

      <button
        type="button"
        aria-label="Close"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="absolute top-4 right-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
      >
        <XIcon size={24} weight="bold" />
      </button>

      {count > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-white/70">
          {index + 1} / {count}
        </div>
      )}
    </motion.div>
  );
}

function normalizeBlocks(images: Item["images"]): HygraphImagesBlock[] {
  if (!images) return [];
  if (Array.isArray(images)) return images;
  return [images];
}

export default function ItemGrid({ items }: ItemGridProps) {
  const [activeItem, setActiveItem] = useState<Item | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (items.length === 0) {
    return (
      <div className="px-6 py-20 text-center text-ink/60">
        No items yet.
      </div>
    );
  }

  const sortedItems = [...items].sort(
    (a, b) =>
      (b.date ? new Date(b.date).getTime() : 0) -
      (a.date ? new Date(a.date).getTime() : 0),
  );

  const prepared = sortedItems.map((item) => ({
    item,
    blocks: normalizeBlocks(item.images),
    embedUrl: resolveEmbedUrl(item.embedPlayer) ?? undefined,
  }));

  // Flat list of every image on the page, in render order, for lightbox navigation.
  const allImages = prepared.flatMap(({ blocks }) =>
    blocks.flatMap((block) => (block.images ?? []).map((img) => img.url)),
  );

  let runningIndex = 0;
  const itemStarts = prepared.map(({ blocks }) => {
    const start = runningIndex;
    runningIndex += blocks.reduce(
      (n, block) => n + (block.images?.length ?? 0),
      0,
    );
    return start;
  });

  return (
    <>
      <div className="flex flex-col gap-12">
        {prepared.map(({ item, blocks, embedUrl }, itemIdx) => {
          let blockCursor = itemStarts[itemIdx];

          return (
            <article key={item.id} className="flex flex-col gap-4 md:grid md:grid-cols-[15%_1fr] md:gap-6 md:items-start">
              <div className="text-left md:items-end md:text-right text-xs md:text-base 2xl:text-lg flex flex-col gap-1">
                <span className="font-semibold">
                  {item.name}
                </span>
                {item.date && (
                  <p className="lowercase text-xs md:text-base 2xl:text-lg text-ink/60">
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
              <>
                {blocks.length > 0 ? (
                  blocks.map((block, i) => {
                    const start = blockCursor;
                    blockCursor += block.images?.length ?? 0;
                    return (
                      <BlockGrid
                        key={i}
                        block={block}
                        embedUrl={i === 0 ? embedUrl : undefined}
                        embedTitle={item.name}
                        imageStart={start}
                        onImageClick={setLightboxIndex}
                      />
                    );
                  })
                ) : (
                  embedUrl && (
                    <div
                      className="flex flex-col sm:grid gap-4 sm:gap-2"
                      style={{ gridTemplateColumns: "repeat(1, minmax(0, 1fr))" }}
                    >
                      <EmbedPlayerTile src={embedUrl} title={item.name} />
                    </div>
                  )
                )}
              </>
            </article>
          );
        })}
      </div>

      <ItemModal item={activeItem} onClose={() => setActiveItem(null)} />

      <AnimatePresence>
        {lightboxIndex !== null && allImages.length > 0 && (
          <Lightbox
            key="lightbox"
            images={allImages}
            index={lightboxIndex}
            onIndex={setLightboxIndex}
            onClose={() => setLightboxIndex(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
