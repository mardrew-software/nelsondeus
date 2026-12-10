import { useState, type ComponentType } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AppleLogoIcon,
  ArrowLeft,
  DiscIcon,
  EqualizerIcon,
  InstagramLogoIcon,
  ParallelogramIcon,
  SpotifyLogoIcon,
  XIcon,
  YoutubeLogoIcon,
  type IconProps,
} from "@phosphor-icons/react";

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

const LINKS: MenuLink[] = [
  { label: "visuals", to: "/visuals" },
  { label: "music", to: "/music" },
  { label: "about", to: "/about" },
  { label: "store", to: "/store" },
];

const SOCIAL_MEDIA_LINKS: SocialMediaLink[] = [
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

export default function Menu() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <>
      {!open && (
        <motion.button
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          onMouseEnter={() => setOpen(true)}
          className="fixed left-6 top-6 z-50 h-10 w-10 shrink-0 rounded-full bg-black shadow-lg focus:outline-none focus:ring-2 focus:ring-black/30"
          animate={{ y: [0, -8, 0] }}
          transition={{
            duration: 1.6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          whileTap={{ scale: 0.9 }}
        />
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black"
            onMouseLeave={() => setOpen(false)}
          >
            {!isHome && (
              <Link
                to="/"
                onClick={() => setOpen(false)}
                aria-label="Back to home"
                className="fixed left-6 top-6 z-50 flex h-10 w-10 items-center justify-center text-pink-site transition-transform hover:-translate-x-0.5 hover:text-white"
              >
                <ArrowLeft size={28} weight="bold" />
              </Link>
            )}

            <nav className="mb-8 flex flex-col items-center gap-4 md:gap-8">
              {LINKS.map((link, i) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.06 }}
                >
                  <Link
                    to={link.to}
                    onClick={() => setOpen(false)}
                    style={{ fontFamily: "Faster One, sans-serif", fontSize: "42px" }}
                    className="text-4xl font-light uppercase tracking-tight text-pink-site transition-colors hover:text-white md:text-12xl"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="fixed bottom-8 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 flex-wrap justify-center"
            >
              {SOCIAL_MEDIA_LINKS.map(({ label, to, Icon, weight = "fill" }) => (
                <Link
                  key={label}
                  to={to}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="text-pink-site transition-colors hover:text-white"
                  aria-label={label}
                >
                  <Icon size={28} weight={weight} />
                </Link>
              ))}
            </motion.div>

            <motion.button
              type="button"
              onClick={() => setOpen(false)}
              className="fixed right-6 top-6 z-50 flex h-10 w-10 cursor-pointer items-center justify-center text-pink-site transition-colors hover:text-white"
              aria-label="Close menu"
            >
              <XIcon size={28} weight="bold" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}