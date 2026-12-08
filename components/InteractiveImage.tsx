import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Hotspot } from "../lib/homeConfig";

interface InteractiveImageProps {
  baseImage: string;
  hotspots: Hotspot[];
}

export default function InteractiveImage({ baseImage, hotspots }: InteractiveImageProps) {
  return (
    <div className="relative w-full max-w-5xl select-none">
      <img src={baseImage} alt="Nelson Deus" className="w-full" draggable={false} />
      {hotspots.map((hotspot) => (
        <HotspotArea key={hotspot.to} hotspot={hotspot} />
      ))}
    </div>
  );
}

function HotspotArea({ hotspot }: { hotspot: Hotspot }) {
  const [hovered, setHovered] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!hovered || hotspot.frames.length === 0) return;
    const id = window.setInterval(() => {
      setFrameIndex((i) => (i + 1) % hotspot.frames.length);
    }, 400);
    return () => window.clearInterval(id);
  }, [hovered, hotspot.frames.length]);

  const { top, left, width, height } = hotspot.area;

  return (
    <button
      type="button"
      onClick={() => navigate(hotspot.to)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setFrameIndex(0);
      }}
      style={{
        position: "absolute",
        top: `${top}%`,
        left: `${left}%`,
        width: `${width}%`,
        height: `${height}%`,
      }}
      className="group cursor-pointer"
      aria-label={hotspot.label}
    >
      {hovered && hotspot.frames.length > 0 && (
        <img
          src={hotspot.frames[frameIndex]}
          alt={hotspot.label}
          className="h-full w-full object-cover"
          draggable={false}
        />
      )}
      <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-ink/80 px-3 py-1 text-sm uppercase tracking-wide text-pink-site opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        {hotspot.label}
      </span>
    </button>
  );
}
