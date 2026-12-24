# You May, You May Not (was "Yes, Maybe, Not Today") — Spec

Renamed 24 Dec 2026 (Juliette). Colour labels now: Green "You may" · Orange "Ask me first" · Red "Not today" · Blue "I'd like to try" · Black "You may not". The first screen teaches what "you may" means, from her book. Short link /practice/you-may. Keyword MAY.

## Objective
A free practice inside Juliette's Feel Fully You app (app.feelfullyyou.com) where anyone, women and men, single or partnered, marks how they feel about specific touches today, for giving and for receiving, using Juliette's colour key. It gives them a first real feel for the app, shows them their own map in about 15 minutes, lets partners compare by link, and leads to one paid next step: 31 Touch Points (£27), with The Touch Map (feelfullyyou.com/touch-map) named throughout as the step after that. It is Juliette's own work (Touch Map colours, Touch Languages, TOUCH), inspired by but not copied from a third-party likes-and-limits sheet.

## Requirements
R1. A new free practice page in the practice-app named "Yes, Maybe, Not Today", reachable at /practice/yes-maybe-not-today.
R2. Before the practice opens, the existing FreeEmailGate asks for first name and email only (no password), with a new Freebie value "yes-maybe-not-today". Signed-in people and people who already gave their details on this phone skip the form, as on the other free practices.
R3. The sign-up sends first name and email to Kit through the existing /api/kit-signup route with a NEW tag for this practice. The tag is created only after Juliette says yes; until then the build uses a placeholder constant clearly marked TODO.
R4. The first screen says what it is in one or two lines, says "For today: your answers can change, and that's the point", and names The Touch Map once: "This is a glimpse of what The Touch Map does." with a link to https://feelfullyyou.com/touch-map.
R5. The colour key is shown at the top and is the same everywhere: Green "Yes, please" · Orange "Maybe. Ask me first" · Red "Not today" · Blue (#D8DFE1) "Want to try" · Black "Definitely not" (a limit, always, until I say otherwise). Red and Definitely not are explained as different: Red is today, Definitely not is always.
R6. Every touch has two answers, Giving and Receiving, each one tap from the five colours. A second tap on the same colour clears it.
R7. The touches, in seven sections, in this order and wording:
  - How touch arrives: A hug from behind while you're at the kettle · A hand on your cheek you can see coming · Being asked, "Can I hold you?" · A brush past you in the hallway · A kiss on the neck while you're on the phone · Being pulled in by the hip in bed
  - Where on my body: Scalp and hair · Face and lips · Neck · Back and shoulders · Breasts and chest · Inner thighs · Bottom · Feet
  - Kinds of touch: Massage · Kissing · Biting · Scratching · Grabbing and pulling hair · Spanking · Tickling
  - Energy and anticipation: A hand hovering just above your skin · Eye gazing · Breathing together · Teasing, being made to wait
  - Sensual: Massage oil and candlelight · Warm and cold on the skin · Feathers, fur or silk · Food play · Bathing together
  - Direct: Hands on genitals · Oral sex · Penetration · Toys · Watching each other
  - Kinky: Being in charge · Handing over control · Dirty talk · Praise · Orgasm control and denial · Roleplay · Blindfold · Restraints or rope · Hot wax · Being flogged or paddled
R8. No touch, section or result is ever labelled with an Erotic Blueprint type (Energetic, Sensual, Sexual, Kinky as a type, Shapeshifter), and the practice never sorts anyone into a type. "Kinky" appears only as Juliette's section name.
R9. The Kinky section can be skipped with one tap ("Skip this section"), and skipping leaves its touches unanswered.
R10. Answers are saved on the phone (localStorage) after every tap and restored on return, so a person who leaves halfway comes back to where they were.
R11. Answers are never sent to Kit or linked to a person. Only first name and email go to Kit (R3). The only answer data that leaves the phone is the anonymous counts in R20, which carry no user id, email, IP address, share link or free text.
R12. "See my map" shows the person's own result: their touches grouped by colour (Yes please, Want to try, Maybe, Not today, Definitely not), each showing Giving, Receiving or both.
R13. "Share with my partner" creates a link whose answers are carried in the URL fragment (after #), so they never reach a server. Opening it shows the partner a fresh list, and the comparison appears only after the partner has finished theirs.
R14. The comparison pairs Partner A's Giving with Partner B's Receiving, and the other way round, per touch: both in Yes please or Want to try → "Yes, both of you" · either Definitely not → "Leave this one" · either Not today (and no Definitely not) → "Not today" · anything else answered by both → "Talk about it". A blank on either side shows nothing for that touch.
R15. After the comparison (or after "See my map" for someone single), one closing line points to the Dyad conversation: "Sit facing each other. Take one touch at a time. Tell me what happened inside you when you read it." (from the book, Chapter 9).
R16. The end screen has ONE offer: 31 Touch Points, £27, with one button to the app's existing 31 Touch Points purchase path and the existing guarantee line (do 21 of the 31 days; refund between day 31 and 60). Under it one quiet line: "When you want your whole body mapped, that's The Touch Map." linking to https://feelfullyyou.com/touch-map.
R17. A person who already owns 31 Touch Points sees no 31 Touch Points offer; the end screen points to The Touch Map instead.
R18. Five Kit emails are drafted in Juliette's voice for her to read, not loaded into Kit until she says yes: E1 straight away, the link back to their map plus Red versus Definitely not; E2 a teaching email with no offer; E3 the bridge to 31 Touch Points with the price stated; E4 a real story from her book or story bank that answers the usual hesitation; E5 a clean last ask. Plus one short email for people who open and do not click.
R19. The practice appears in the app's list of free practices in the same style as the others.
R20. Anonymous counts, in the same way as the existing anon_counts table for 31 Touch Points (supabase/migrations/20261028_anon_counts.sql): a new migration adds the events ymnt_open, ymnt_done, ymnt_shared, ymnt_compare_done, ymnt_buy_click and ymnt_answer (touch id, giving or receiving, colour), plus the person's own "I am" answer if the gate or page asks it (woman / man / non-binary / not given). Each row holds only the event, those fields and a timestamp. Written by the server only; nobody else can read or write it. A changed answer counts its latest colour per touch per phone, not every tap.
R21. The first screen carries one line: "We count answers anonymously, to learn what people want. Your name is never attached."
R22. A monthly report for Juliette in the Motherboard (Drive FFY HQ/Motherboard): for the month, opens, finishes, shares, comparisons and 31 Touch Points clicks; the top ten "Want to try" and the top ten "Definitely not" for giving and for receiving; and the same split by woman / man where given. Built from the counts in R20 by a script she or a session can run; no names, no emails.

## Out of scope
- The ManyChat keyword and DM for Instagram (a separate step after launch).
- Loading the emails into Kit and creating the tag (only after Juliette's yes).
- Storing anyone's answers against their name or email, tagging people in Kit by their answers, accounts for partners, or syncing across devices.
- Changes to The Touch Map, 31 Touch Points, the TOUCH funnel checkout or any other practice.
- A printable or Google Sheet version.
- The most extreme items from the reference sheet (bodily fluids, fisting, group sex, breath play).

## Constraints
- Stack: the existing practice-app (Next.js, Netlify, Supabase auth), repo JulietteKaraman/couples-cards-app, folder Desktop/Cards Project/couples-cards-app/practice-app. Reuse FreeEmailGate, /api/kit-signup and the app's existing page styles; no new libraries.
- Build in a worktree or branch; nothing is pushed or deployed without Juliette's explicit yes. Run /preflight before any push.
- Voice: British English, no em dashes, no sentences starting "And", never "problem" or "issue", never "lovely", touch not only sex. Facts from brain/canon.md (31 Touch Points £27, its guarantee, The Touch Map).
- Never name or imply a Blueprint type as a result (her old licence, clause 7.4). Jaiya is not named in this practice.
- Brand colours only, apart from the five key colours in R5. Pink is banned.
- Do not touch other practices, the cards app (feelfullyyou.com/my-cards) or the website.

## Edge cases
E1. They stop halfway: answers are on the phone and the practice reopens where they left off.
E2. They skip a touch: it stays blank, means "not answered", and never counts as a no.
E3. Single: no partner screens unless they tap "Share with my partner"; their map is the result.
E4. Partner has not finished: the shared link opens a fresh list; the comparison shows only once both are done.
E5. One Yes and one Definitely not: always "Leave this one".
E6. They change their mind: any answer can be changed any time; "For today" stays at the top.
E7. Already signed in to the app: no sign-up step.
E8. Already owns 31 Touch Points: the end screen points to The Touch Map (R17).
E9. Kinky section not for them: one-tap skip (R9).
E10. Privacy: answers never leave the phone except as anonymous counts (R20) and inside a share link the person sends themselves.
E11. Signed up for another freebie before: not asked again, still gets this practice's tag and emails.
E12. Storage blocked (private browsing): the practice still works for the visit and says once that answers will not be saved on this phone.
E13. A damaged or old share link: shows "This link didn't open. Ask them to send it again." and the person's own list still works.

## Definition of done
D1. Visiting /practice/yes-maybe-not-today on a 375px phone screen, signed out, shows the sign-up step with first name and email only.
D2. After entering details, the practice opens at once, and Kit receives the person on the new tag (checked on a non-admin test address).
D3. The first screen shows the "For today" line and the Touch Map line linking to feelfullyyou.com/touch-map (link returns 200).
D4. The key shows the five colours and labels exactly as in R5.
D5. All seven sections and every touch in R7 appear, in order, each with Giving and Receiving.
D6. A search of the page text finds no Blueprint type used as a label or result (R8).
D7. "Skip this section" on Kinky leaves those touches blank and moves on.
D8. Answering 10 touches, closing the tab and reopening restores all 10.
D9. The browser's network panel shows the sign-up call carrying only name and email, and the count calls carrying only the R20 fields: no email, name, user id or share link.
D17. After finishing on a test phone, the anonymous counts table holds the test's events with no user id, email or IP column.
D18. Running the report script for the test month writes a report file to the Motherboard folder listing the test answers in the top-ten lists.
D19. The first screen shows the R21 line.
D10. "See my map" groups answers by colour, showing Giving and Receiving.
D11. A share link opened in a second browser shows a fresh list; after finishing it, both sides see the comparison with the four labels from R14, and one test touch with Yes and Definitely not shows "Leave this one".
D12. The end screen shows only 31 Touch Points £27 with the guarantee line and the Touch Map line; the button opens the existing 31 Touch Points purchase path.
D13. A test account that owns 31 Touch Points sees the Touch Map step instead.
D14. The page passes ~/.claude/hooks/voice-guard.py --scan with no hits, and /preflight shows zero flags.
D15. The five emails plus the opener-no-click email exist as drafts for Juliette's read, each passing the voice guard.
D16. The practice is listed with the other free practices in the app.
