import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  HouseIcon,
  XIcon
} from "@phosphor-icons/react";
import { availableLinks, parseSocialLinks } from "@/lib/utils";
import { useSiteData } from "@/lib/data";

export default function Menu() {
  const [open, setOpen] = useState(false);
  const [seed, setSeed] = useState(0);
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const { data } = useSiteData();
  const socialLinks = parseSocialLinks(data.abouts[0]?.links);
  const links = availableLinks(data.items);

  const inkRadius = useMemo(() => {
    if (typeof window === "undefined") return 1500;
    // Stop at 3/4 of the diagonal so the ink shape stays visible
    // and part of the page shows through at the far corner.
    return Math.hypot(window.innerWidth, window.innerHeight) * 0.75;
  }, []);

  const openMenu = () => {
    setSeed(Math.round(Math.random() * 1000));
    setOpen(true);
  };

  return (
    <>
      {!open && (
        <motion.button
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={openMenu}
          className="cursor-pointer fixed left-6 top-6 z-50 h-10 w-10 shrink-0 rounded-full bg-black shadow-lg focus:outline-none focus:ring-2 focus:ring-black/30"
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
            className="fixed inset-0 z-40 flex items-center justify-center"
            onMouseLeave={() => setOpen(false)}
          >
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <filter
                  id="ink-stain"
                  x="-25%"
                  y="-25%"
                  width="150%"
                  height="150%"
                >
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.012"
                    numOctaves="4"
                    seed={seed}
                    result="noise"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="noise"
                    scale="110"
                    xChannelSelector="R"
                    yChannelSelector="G"
                  />
                </filter>
              </defs>
              <motion.circle
                cx={44}
                cy={44}
                fill="#000"
                filter="url(#ink-stain)"
                initial={{ r: 0 }}
                animate={{ r: inkRadius }}
                exit={{ r: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>

            <motion.div
              className="relative flex h-full w-full items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {!isHome && (
                <Link
                  to="/"
                  onClick={() => setOpen(false)}
                  aria-label="Back to home"
                  className="fixed left-16 top-6 z-50 flex h-10 w-10 items-center justify-center text-pink-site transition-transform hover:-translate-x-0.5 hover:text-white"
                >
                  <HouseIcon size={28} weight="fill" />
                </Link>
              )}

              <nav className="mb-8 flex flex-col items-center gap-4 md:gap-8">
                {links.map((link, i) => (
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
                      className="text-4xl lg:text-6xl font-light uppercase tracking-tight text-pink-site transition-colors hover:text-white md:text-12xl"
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
                className="fixed bottom-8 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 justify-center"
              >
                {socialLinks.map(({ label, to, Icon, weight = "fill" }) => (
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
                className="fixed left-6 top-6 z-50 flex h-10 w-10 cursor-pointer items-center justify-center text-pink-site transition-colors hover:text-white"
                aria-label="Close menu"
              >
                <XIcon size={28} weight="bold" />
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}