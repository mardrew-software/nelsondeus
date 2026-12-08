import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import InteractiveImage from "../components/InteractiveImage";
import { HOME_BASE_IMAGE, HOTSPOTS } from "../lib/homeConfig";

const MOBILE_LINKS = [
  { label: "visuals", to: "/visuals" },
  { label: "music", to: "/music" },
  { label: "about", to: "/about" },
];

export default function Home() {
  return (
    <Layout>
      {/* Desktop: full interactive collage */}
      <div className="hidden min-h-screen items-center justify-center px-4 py-8 md:flex">
        <InteractiveImage baseImage={HOME_BASE_IMAGE} hotspots={HOTSPOTS} />
      </div>

      {/* Mobile: simplified layout (hover-based animation not viable on touch) */}
      <div className="flex min-h-screen flex-col items-center justify-center gap-10 px-6 py-12 md:hidden">
        <img
          src={HOME_BASE_IMAGE}
          alt="Nelson Deus"
          className="w-full max-w-md select-none"
          draggable={false}
        />
        <nav className="flex w-full flex-col items-center gap-6">
          {MOBILE_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="w-full max-w-xs rounded-full border border-ink py-4 text-center text-2xl font-medium uppercase tracking-wide text-ink transition-colors hover:bg-ink hover:text-pink-site"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </Layout>
  );
}
