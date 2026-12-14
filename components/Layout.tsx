import type { ReactNode } from "react";
import Menu from "./Menu";
import { useLocation } from "react-router-dom";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export default function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <div className="min-h-screen bg-pink-site px-6 py-6 md:px-10 md:py-12">
      <div className={`w-full ${isHome ? "hidden md:flex" : "flex"}`}> <Menu /></div>
      <main className="max-w-[80vw] mx-auto">{children}</main>
    </div>
  );
}
