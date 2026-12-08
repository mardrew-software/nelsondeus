import type { ReactNode } from "react";
import Menu from "./Menu";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-pink-site">
      <Menu />
      <main className="max-w-6xl mx-auto ">{children}</main>
    </div>
  );
}
