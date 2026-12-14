import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { HOME_BASE_IMAGE } from "../lib/homeConfig";
import { availableLinks, parseSocialLinks } from "@/lib/utils";
import { useSiteData } from "@/lib/data";

export default function Home() {
  const { data } = useSiteData();
  const socialLinks = parseSocialLinks(data.abouts[0]?.links);
  const links = availableLinks(data.items);

  return (
    <Layout>
      {/* Desktop: full interactive collage */}
      <div className="hidden min-h-screen items-center justify-center md:flex">
        {/* <InteractiveImage baseImage={HOME_BASE_IMAGE} hotspots={HOTSPOTS} /> */}
        <img src={HOME_BASE_IMAGE} alt="Nelson Deus" className="max-h-full" draggable={false} />
      </div>

      {/* Mobile: simplified layout (hover-based animation not viable on touch) */}
      <div className="w-full h-full md:hidden">
        <div className="top-16 left-1/2 -translate-x-1/2 h-full w-full fixed">
          <nav className="fixed z-10 flex w-full flex-col justify-center items-center gap-6">
            {links.map((link) => (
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
            className="select-none"
            draggable={false}
          />
        </div>
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 justify-center">
          {socialLinks.map(({ label, to, Icon, weight = "fill" }) => (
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
