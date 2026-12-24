import { redirect } from "next/navigation";

// You May, You May Not (renamed 24 Dec 2026, Juliette: "yes to YOU MAY"). The short link for the MAY keyword.
// The practice itself stays at /practice/yes-maybe-not-today so every link already sent keeps working.
export default function YouMay() {
  redirect("/practice/yes-maybe-not-today");
}
