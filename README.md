<div align="center">

# 🎅 Secret Santa

**Anonymous wishlists. Real-time gift giving.**

[![Live](https://img.shields.io/badge/live-wishlist--santa.vercel.app-c22a2a?style=for-the-badge&logo=vercel&logoColor=white)](https://wishlist-santa.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ecf8e?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)

<img src="docs/screenshots/landing.png" alt="Secret Santa landing page with a 3D gift scene and a framed wishlist letter" width="100%">

</div>

---

## 🎄 What it is

A free, no-signup Secret Santa for offices, families, and friends. Create a room,
share the 6-letter code, and everyone writes an anonymous wishlist. Then each
player picks a gift idea from the pool and chooses who receives it. When everyone
has chosen, the reveal shows **who gifted what to whom — and who actually wanted it**.

No accounts. No app. Just a room code and a little Christmas magic.

## ✨ Features

- 🎁 **Rooms of up to 10** — one 6-letter code, shareable link
- 🤫 **Anonymous wishlists** — 2–5 ideas per person, owners hidden until the reveal
- 🎯 **Gift + recipient** — pick a gift, choose who gets it; never your own, never yourself
- ⚡ **Real-time** — lobby, wishlists, and claims update live for everyone
- ✨ **The big reveal** — gift, wanter, giver, and recipient in one table
- 🔒 **No accounts** — anonymous sessions, device-local
- 🛡️ **Rate-limited and self-cleaning** — per-user and per-IP limits, rooms expire automatically

## 🎬 How it works

Santa walks you through it on first visit:

<img src="docs/screenshots/how-to-play.png" alt="Santa teaching the game at a chalkboard" width="100%">

| Step | What happens |
|---|---|
| 1 | **Make a room** — share the 6-letter code, up to 10 players |
| 2 | **Write your wishlist** — everyone lists a few ideas, nobody sees who wrote what |
| 3 | **Gift it forward** — pick a gift, choose who receives it |
| 4 | **The big reveal** — who gifted what to whom, and who wanted it |

## 📸 Screens

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/lobby.png" alt="Lobby with the player roster"><br><sub><b>Lobby</b> — roster, host start</sub></td>
    <td width="50%"><img src="docs/screenshots/wishlist.png" alt="Wishlist letter form"><br><sub><b>Wishlist</b> — a letter to Santa</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/gifting.png" alt="Gifting board with gift selection and recipient picker"><br><sub><b>Gifting</b> — pick a gift, choose a recipient</sub></td>
    <td width="50%"><img src="docs/screenshots/reveal.png" alt="Reveal table with gift, wanter, giver, recipient"><br><sub><b>Reveal</b> — gift, wanter, giver, recipient</sub></td>
  </tr>
</table>

## 🧱 Stack

- **Next.js 16** — App Router, client components + RPC
- **Supabase** — Postgres, Row Level Security, Realtime, anonymous auth
- **Vercel** — hosting and previews
- **Tailwind CSS 4** — evergreen, gold, and parchment theme
- **Web Audio** — a synthesized Jingle Bells loop, no audio files

## 🔐 Data & privacy

The full write-up lives at **[wishlist-santa.vercel.app/privacy](https://wishlist-santa.vercel.app/privacy)**.

- **Stored:** anonymous user id, display name, room, wishlist text, claims, claim events, rate-limit counters, session token.
- **Not stored:** emails, passwords, phone numbers, social logins, analytics, tracking pixels, payment data.
- **Hidden until reveal:** gift ownership and the claimer↔gift mapping. `gifts` and `claims` have no client grants and are not published to realtime.
- **Safe by construction:** RLS on every table, RPC-only writes, publishable key only, per-user and per-IP limits.

## ⏳ Retention

| Data | Expires after |
|---|---|
| Lobby room | 24h idle |
| Game in progress | 48h idle |
| Revealed room | 24h |
| Rate-limit counters | 1h |
| Anonymous user with no room | 7 days |

A `pg_cron` job (`ss-cleanup`) runs `cleanup_expired()` every 15 minutes. Deleting a room cascades to its players, gifts, claims, and claim events.

## 🚀 Local setup

1. Create a Supabase project.
2. Enable anonymous sign-ins: **Authentication → Sign In / Providers → Anonymous**.
3. Run every file in `supabase/migrations/` in order (or `supabase db push`).
4. `cp .env.example .env.local` and fill in the project URL and anon key.
5. `npm install && npm run dev`.

## ☁️ Deploy

Import the repo on Vercel, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, deploy.

## 🛡️ Rate limits

Every RPC calls `enforce_rpc_limit` (fixed-window counters in `rate_limits`):

| RPC | per user / min | per IP / min |
|---|---|---|
| `create_room` | 5 | 20 |
| `join_room` | 10 | 40 |
| `start_game` | 10 | 50 |
| `submit_gifts` | 5 | 50 |
| `claim_gift` | 30 | 120 |
| `finish_game` | 10 | 50 |
| `get_state` | 120 | 600 |

## 📜 Rules

- 2–10 players per room.
- 2–5 gift ideas per person (host chooses).
- One gift per player, one claim per gift, never your own idea, never to yourself.
- Host starts the game and can finish early; the game auto-reveals when everyone has chosen.

## 🗂️ Project structure

```text
app/
  page.tsx              landing — 3D scene + framed letter form
  layout.tsx            fonts, metadata, theme
  icon.svg              gift-box favicon
  privacy/page.tsx      data & privacy
  room/[code]/
    page.tsx            room route
    RoomClient.tsx      realtime shell
    JoinCard.tsx        invite letter
    Lobby.tsx           roster + start
    SubmitGifts.tsx     wishlist letter
    ClaimBoard.tsx      gift + recipient picker
    Reveal.tsx          results table
components/
  GiftScene.tsx         CSS-3D gifts, tree, baubles
  SnowCanvas.tsx        canvas snow
  HowToPlay.tsx         Santa's chalkboard lessons
  Santa.tsx             animated Santa SVG
  MusicToggle.tsx       synthesized Christmas loop
  GitHubLink.tsx
lib/
  supabase.ts           browser client + session recovery
  music.ts              Web Audio sequencer
  types.ts
supabase/migrations/    0001 → 0006
```

---

<div align="center">

**Made for a merry little Christmas** 🎄

</div>
