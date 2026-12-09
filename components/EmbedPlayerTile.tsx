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

export default EmbedPlayerTile;