import baseImg from "../assets/home/base.png";
import frame1 from "../assets/home/frame-1.jpg";
import frame2 from "../assets/home/frame-2.jpg";
import frame3 from "../assets/home/frame-3.jpg";

export interface Hotspot {
    /** Route this hotspot navigates to */
    to: string;
    /** Label shown on hover */
    label: string;
    /** Position & size as percentages of the base image */
    area: { top: number; left: number; width: number; height: number };
    /** Frame images cycled on hover (the user will provide their own 3 frames) */
    frames: string[];
}

/**
 * Homepage interactive image configuration.
 *
 * `area` uses percentages so hotspots scale with the image. Tune these to
 * match the final collage. Replace `frames` with the user's own frame sets.
 */
export const HOME_BASE_IMAGE = baseImg;

export const HOTSPOTS: Hotspot[] = [
    {
        to: "/visuals",
        label: "visuals",
        area: { top: 8, left: 40, width: 55, height: 42 },
        frames: [frame1, frame2, frame3],
    },
    {
        to: "/music",
        label: "music",
        area: { top: 28, left: 6, width: 42, height: 55 },
        frames: [frame2, frame3, frame1],
    },
    {
        to: "/videos",
        label: "videos",
        area: { top: 28, left: 6, width: 42, height: 55 },
        frames: [frame2, frame3, frame1],
    },
    {
        to: "/archive",
        label: "archive",
        area: { top: 28, left: 6, width: 42, height: 55 },
        frames: [frame2, frame3, frame1],
    },
    {
        to: "/about",
        label: "about",
        area: { top: 52, left: 28, width: 50, height: 42 },
        frames: [frame3, frame1, frame2],
    },
];
