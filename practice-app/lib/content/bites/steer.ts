// THE STEER, small product (2 Dec 2026, Juliette: "Yes, partner version", price 7).
// Her words come from the Touch Map steer content (lib/content/touch-map.ts) and her
// recorded Steer intro (29 Oct). Nothing is invented. Partner version: he touches, she steers.
import type { Bite } from "@/components/BitePage";

const WORDS = ["Further down", "A tiny bit forward", "Slower", "Lighter", "Firmer", "Tilt", "Stay there", "More", "Too fast"];
const pills = WORDS.map((w) => `<span style="display:inline-block;margin:0 8px 10px 0;padding:11px 18px;border:1.5px solid rgba(221,201,142,.55);border-radius:999px;font-size:16px;color:#f1ece2">${w}</span>`).join("");

export const BITE = {
  slug: "the-steer",
  short: "steer",
  title: "The Steer",
  line: "Most of us were never taught to say it. <em>We just lie there and hope.</em>",
  meta: "2 minutes · my voice · nine words",
  hero: {
    type: "photo",
    src: "/31-touch-points/ja-hands-on-shoulders-scarf.jpg",
    alt: "Alex behind Juliette, his hands on her shoulders, her eyes closed and her hands moving as she steers",
    pos: "50% 30%",
    ratio: "4 / 5",
  },
  me: "/bites/the-trace/hub/me.jpg",
  checkinStep: "do",
  doneLine: "Keep steering until it lands.",
  doorImg: "/the-full-stop/up-31tp.jpg",
  doors: [
    {
      href: "https://feelfullyyou.com/the-trace",
      title: "The Trace",
      line: "He leads. You receive. Ten minutes, clothes on, my voice guiding you both.",
      price: "£17",
      img: "/bites/the-trace/photos/juliette-alex-hand-on-jaw.jpg",
    },
    {
      href: "https://feelfullyyou.com/31-touch-points",
      title: "31 Touch Points",
      line: "31 days back to each other, through touch, fun and play. One small practice a day, in the app.",
      price: "£27",
      img: "/the-full-stop/up-31tp.jpg",
    },
  ],
  steps: [
    {
      id: "watch",
      name: "Watch me",
      blocks: [
        {
          type: "html",
          html: `<div class="kicker">01</div><h2>Watch me tell him</h2><p class="lead">A little left. Tilt a bit. There.</p><video controls playsinline preload="metadata" poster="/touch-map/taster-neck-kiss-poster.jpg" src="/touch-map/taster-neck-kiss.mp4" style="width:100%;max-height:70vh;border-radius:18px;background:#0D3535;margin:14px 0"></video>`,
        },
        {
          type: "voice",
          lab: "Start here",
          title: "Hear me say it",
          src: "/touch-map/audio/steer-intro.m4a",
          id: "vn-steer-intro",
          welcome: true,
        },
      ],
    },
    {
      id: "words",
      name: "Your words",
      blocks: [
        {
          type: "html",
          html: `<div class="kicker">02</div><h2>Your nine words</h2><p>Say each one out loud once, before you start.</p><div style="margin:18px 0 6px">${pills}</div><p class="lead" style="margin-top:22px">It might feel silly. Say it anyway.</p><p>Most of us were never taught to say it.</p>`,
        },
      ],
    },
    {
      id: "do",
      name: "Do it",
      blocks: [
        {
          type: "html",
          html: `<div class="kicker">03</div><h2>Now over to you</h2><ol class="steps"><li><span class="n">1</span><div><b>Pick one place</b><p>The back of the neck is a good start. One of you touches. One of you steers.</p></div></li><li><span class="n">2</span><div><b>Touch it just as it comes</b><p>Don't fix anything yet.</p></div></li><li><span class="n">3</span><div><b>Now do it again, and steer it</b><p>Out loud, in tiny words. "Further down." "Slower." "Stay there."</p></div></li><li><span class="n">4</span><div><b>Keep steering until it lands</b><p>You'll know. A breath out. Goosebumps. A little laugh.</p></div></li></ol>`,
        },
        { type: "timer", min: 2 },
      ],
    },
    {
      id: "after",
      name: "After",
      blocks: [
        {
          type: "html",
          html: `<div class="kicker">04</div><h2>If it landed</h2><p>Green, yes. Orange, maybe. Red, not right now. All of it is information.</p><p>Say the word that worked best out loud once more. Then do it again tomorrow.</p>`,
        },
      ],
    },
  ],
} as unknown as Bite;
