import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { HOME_BASE_IMAGE } from "../lib/homeConfig";
import { LINKS, SOCIAL_MEDIA_LINKS } from "@/lib/utils";

export default function Home() {
  return (
    <Layout>
      {/* Desktop: full interactive collage */}
      <div className="hidden min-h-screen items-center justify-center md:flex">
        {/* <InteractiveImage baseImage={HOME_BASE_IMAGE} hotspots={HOTSPOTS} /> */}
        <img src={HOME_BASE_IMAGE} alt="Nelson Deus" className="max-h-full" draggable={false} />
      </div>

      {/* Mobile: simplified layout (hover-based animation not viable on touch) */}
      <div className="w-full h-full flex flex-col justify-between min-h-[calc(100vh-60px)] md:hidden">
        <div className="pt-6 h-full w-full flex flex-col justify-center items-center gap-16">
          <nav className="fixed top-8 left-1/2 -translate-x-1/2 z-10 flex w-full flex-col justify-center items-center gap-6">
            {LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                style={{ fontFamily: "Faster One, sans-serif", fontSize: "42px" }}
                className="text-4xl font-light uppercase tracking-tight text-red-500 transition-colors hover:text-white md:text-12xl"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <img
            src={HOME_BASE_IMAGE}
            alt="Nelson Deus"
            className="fixed top-8 w-full max-w-md select-none"
            draggable={false}
          />
        </div>
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 justify-center">
          {SOCIAL_MEDIA_LINKS.map(({ label, to, Icon, weight = "fill" }) => (
            <Link
              key={label}
              to={to}
              target="_blank"
              rel="noopener noreferrer"
              className="text-black transition-colors hover:text-white"
              aria-label={label}
            >
              <Icon size={28} weight={weight} />
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
}
