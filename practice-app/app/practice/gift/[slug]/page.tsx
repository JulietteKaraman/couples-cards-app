"use client";

// app.feelfullyyou.com/practice/gift/<slug>: one gift page for every summit, talk or friend (10 Dec 2026).
// Add a new one in lib/content/gifts.ts. An unknown slug shows the friends wording.
import { useParams } from "next/navigation";
import ConfessionsGift from "@/components/ConfessionsGift";

export default function GiftPage() {
  const params = useParams<{ slug: string }>();
  const slug = (params?.slug || "friends").toLowerCase();
  return <ConfessionsGift slug={slug} freebie={`gift-${slug}`} />;
}
