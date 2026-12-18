# Secret Santa

Real-time Secret Santa party game. Create a room, share the code, everyone submits a wishlist, then claims a gift from the anonymous pool. The reveal shows who wanted what and who gifted it.

## Stack

- Next.js 16 (App Router, client components + RPC)
- Supabase: Postgres, Row Level Security, Realtime, anonymous auth
- Vercel for hosting

## How it works

- `rooms` / `players` / `gifts` / `claims` tables.
- `gifts.owner_player_id` is never exposed to clients; the pool comes from the `get_state` RPC with `is_mine` / `claimed` flags only.
- All mutations are security-definer RPCs: `create_room`, `join_room`, `start_game`, `submit_gifts`, `claim_gift`, `finish_game`.
- Claims are serialized per room with `select ... for update`, plus unique constraints on `claims.gift_id` and `(room_id, player_id)`.
- Realtime: `postgres_changes` on `rooms`, `players`, `claims`; the client refetches `get_state` on any change.

## Local setup

1. Create a Supabase project.
2. Enable anonymous sign-ins: **Authentication → Sign In / Providers → Anonymous**.
3. Run every file in `supabase/migrations/` in order (or `supabase db push`).
4. `cp .env.example .env.local` and fill in the project URL and anon key.
5. `npm install && npm run dev`.

## Deploy

Import the repo on Vercel, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, deploy.

## Rate limits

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

Anonymous sign-ups are rate-limited by Supabase Auth (Authentication → Rate Limits).

## Rules

- 2–10 players per room.
- 2–5 gift ideas per person (host chooses).
- One claim per player, one claim per gift, never your own.
- Host starts the game and can finish early; the game auto-reveals when everyone has claimed.
