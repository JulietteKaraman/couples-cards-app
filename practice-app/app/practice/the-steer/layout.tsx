import type { Metadata } from "next";

// Hidden: reached only from the funnel.
export const metadata: Metadata = {
  title: "The Steer",
  robots: { index: false, follow: false },
  manifest: "/bites/manifests/the-steer.json",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "The Steer" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
