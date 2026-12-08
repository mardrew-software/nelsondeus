import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Item } from "../lib/types";
import { flattenImages, formatDate } from "../lib/utils";
import { XIcon } from "@phosphor-icons/react";

interface ItemModalProps {
  item: Item | null;
  onClose: () => void;
}

export default function ItemModal({ item, onClose }: ItemModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (item) {
      document.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [item, onClose]);

  const images = item ? flattenImages(item.images) : [];
  const cols = images.length === 1 ? 1 : Math.max(1, images[0]?.cols ?? 1);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/80 p-3 backdrop-blur-sm md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="relative flex max-h-[calc(100dvh-1.5rem)] w-fit max-w-[calc(100vw-1.5rem)] flex-col overflow-y-auto rounded-md bg-white p-5 shadow-2xl md:max-h-[calc(100dvh-3rem)] md:max-w-[calc(100vw-3rem)] md:p-6"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4 pr-8">
              <div>
                <h3 className="text-base font-semibold text-ink md:text-lg">
                  {item.name}
                </h3>
                {item.date && (
                  <p className="mt-0.5 text-xs lowercase text-ink/60">
                    {formatDate(item.date)}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="absolute top-5 right-5 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-black hover:opacity-80"
                aria-label="Close"
              >
                <XIcon size={20} />
              </button>
            </div>

            {images.length > 0 && (
              <div
                className="grid w-fit max-w-full items-center justify-items-center gap-3"
                style={{
                  gridTemplateColumns: `repeat(${cols}, minmax(0, max-content))`,
                }}
              >
                {images.map((img, i) => (
                  <img
                    key={i}
                    src={img.url}
                    alt={`${item.name} ${i + 1}`}
                    style={{
                      width: img.width ? `${img.width}px` : "auto",
                      maxWidth: img.width
                        ? `min(${img.width}px, 100%)`
                        : "100%",
                      maxHeight: img.height
                        ? `min(${img.height}px, calc(100dvh - 11rem))`
                        : "calc(100dvh - 11rem)",
                    }}
                    className="h-auto rounded object-contain"
                  />
                ))}
              </div>
            )}

            {item.description?.html && (
              <div
                className="prose prose-sm mt-5 max-w-full text-ink/80"
                dangerouslySetInnerHTML={{
                  __html: item.description.html,
                }}
              />
            )}

            {/* Associated events — minimal display for now */}
            {item.events && item.events.length > 0 && (
              <div className="mt-6 border-t border-ink/20 pt-4">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink/50">
                  Events
                </h4>
                <ul className="space-y-2 text-sm text-ink/80">
                  {item.events.map((ev) => (
                    <li key={ev.id}>
                      <span className="font-medium">{ev.name}</span>
                      {ev.place && (
                        <span className="text-ink/60"> — {ev.place}</span>
                      )}
                      {ev.date && (
                        <span className="text-ink/60">
                          {" "}
                          ({formatDate(ev.date)})
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}