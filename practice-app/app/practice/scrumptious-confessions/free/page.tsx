import { redirect } from "next/navigation";

// The old free-fortnight way in (16 Nov 2026) is gone. 24 Dec 2026 (Juliette: "Pause, members stay"):
// anyone holding an old /free link goes to the waitlist while new sign-ups are closed.
export default function FreeFortnight() {
  redirect("https://feelfullyyou.com/confessions-waitlist");
}
