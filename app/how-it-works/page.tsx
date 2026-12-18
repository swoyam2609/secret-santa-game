
import Link from "next/link";
import { GitHubLink } from "@/components/GitHubLink";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "How the Secret Santa Game Works",
  description:
    "See how a free online Secret Santa works: create a room, share a 6-letter code, write anonymous wishlists, then gift it forward. No signup.",
  path: "/how-it-works",
});

const FAQ = [
  {
    q: "Is the Secret Santa game free?",
    a: "Yes. Creating a room, joining, and the reveal are free. There is no paid tier, no ads, and no account.",
  },
  {
    q: "Do players need an account or an app?",
    a: "No. Players open the link, type a display name, and join. There is no email, password, or download.",
  },
  {
    q: "How many people can join one room?",
    a: "Up to 10 players per room, and each player writes 2 to 5 gift ideas.",
  },
  {
    q: "Is it a random name draw?",
    a: "No. Instead of drawing names, each player picks a gift idea from the board and chooses who receives it. You can never claim your own gift, and no gift is claimed twice.",
  },
  {
    q: "Can other players see my wishlist?",
    a: "They see the ideas but not who wrote them. Gift ownership and who claimed what stay hidden until the reveal.",
  },
  {
    q: "How long does a room last?",
    a: "Rooms expire after inactivity: 24 hours for a lobby or a finished game, 48 hours for a game in progress.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function HowItWorksPage() {
  return (
    <main className="relative flex h-dvh flex-col overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="shrink-0 border-b border-white/5">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-5 py-4">
          <Link
            href="/"
            className="flex items-center gap-2 font-display text-lg text-amber-100"
          >
            <span className="text-xl">🎅</span> Secret Santa
          </Link>
          <Link
            href="/"
            className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-amber-200/40 hover:text-amber-100"
          >
            Create a free room
          </Link>
        </div>
      </header>

      <article className="scroll-area mx-auto w-full max-w-3xl flex-1 overflow-y-auto px-5 py-8">
        <h1 className="font-display text-4xl text-amber-100 sm:text-5xl">
          How the Secret Santa Game Works
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
          A free online Secret Santa for a virtual team, a family spread across
          the country, or a group of friends. No random name draw, no email
          chains — everyone writes an anonymous wishlist, then gifts a real idea
          to someone in the room.
        </p>

        <section className="mt-10">
          <h2 className="font-display text-2xl text-amber-100">
            Step 1 — Create a room and share the code
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            Pick a display name and how many gift ideas each person should write
            (2–5). You get a 6-letter room code and an invite link. Up to 10
            players can join from any browser — no account, no app.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-2xl text-amber-100">
            Step 2 — Everyone writes an anonymous wishlist
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            Each player lists a few things they would love to receive. The board
            shows the ideas, never who wrote them. Wishlists stay anonymous until
            the final reveal.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-2xl text-amber-100">
            Step 3 — Pick a gift and choose who receives it
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            Every player gives one gift for each idea on their own list. Pick a
            gift from the board, then choose the person who receives it. You can
            never gift your own idea, and no gift can be chosen twice. Different
            gifts can go to different people.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-2xl text-amber-100">
            Step 4 — The live reveal
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            When everyone has given their gifts, the reveal shows the full
            picture: the gift, who wanted it, who gifted it, and who received it.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-2xl text-amber-100">
            Secret Santa game vs. a random name draw
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            A classic name draw picks a name for each person and hides it. This
            game skips the draw: the wishlist is the pool, and players decide who
            gets what.
            That means no deadlocks, no “I got myself”, and a reveal that shows
            both the gift and the person who actually wanted it.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl text-amber-100">
            Frequently asked questions
          </h2>
          <div className="mt-4 space-y-4">
            {FAQ.map((item) => (
              <div key={item.q}>
                <h3 className="text-sm font-semibold text-zinc-200">
                  {item.q}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-12 flex items-center justify-between border-t border-white/5 pt-6">
          <Link
            href="/"
            className="text-sm font-medium text-amber-200 underline-offset-4 hover:underline"
          >
            Create a free room →
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/privacy"
              className="text-sm text-zinc-400 transition hover:text-amber-100"
            >
              Privacy &amp; data
            </Link>
            <GitHubLink
              withLabel
              className="text-sm text-zinc-400 hover:text-amber-100"
            />
          </div>
        </div>
      </article>
    </main>
  );
}
