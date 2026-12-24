import type { Metadata } from "next";

// Yes, Maybe, Not Today. specs/yes-maybe-not-today.md (24 Dec 2026).
// Kept out of search until Juliette says it goes live, like the other new free practices.
export const metadata: Metadata = {
  title: "Yes, Maybe, Not Today",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
