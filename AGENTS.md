<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# The Dugout

Guidance for AI agents. Human-facing docs are [README](README.md),
[SETUP](SETUP.md) and [DEPLOY](DEPLOY.md) — read those for what the app is and
how to run it.

## Before you finish

```bash
npm run check          # typecheck → lint → format → knip → unit tests
```

This must pass. Also run, when relevant:

| Changed                | Run                                                               |
| ---------------------- | ----------------------------------------------------------------- |
| `supabase/migrations/` | apply locally with `supabase db reset`, then `npm run seed:local` |
| Anything visual        | `npm run e2e:shots`, then **look at the screenshots**             |

Don't claim something works because it compiles. The build passing and the
feature working are different claims — the matches list rendered perfectly and
was thirty-two thousand pixels tall on a phone.

`typecheck` deliberately runs with `--incremental false`. A stale
`tsconfig.tsbuildinfo` once reported success with thirty errors in the tree.

## Non-negotiables

**Derive, never cache.** A player's record, rating and recent results are all computed
from the matches on every read. Do not add a column, a table or a state
variable that stores a tally — the app used to keep `players.stats` up to date
by hand, and a card showed "No matches played" beside a season of twelve.
If two things can disagree, eventually they will.

**One component per concept.** A player's face is `PlayerAvatar`, everywhere.
Their record comes from `usePlayerRecords`, everywhere. Rendering either by
hand at a call site is how the avatar picker ended up storing `icon:Ghost` and
eight of the nine places that displayed it showed a broken image.

**Never put a secret in a `NEXT_PUBLIC_` variable.** The two Supabase values
are public by design and row-level security is what protects the data. The
`service_role` key is not used anywhere in this app and must not be introduced.

**RLS is the only thing between one team and another's data.** Every `select()`
in `lib/` also filters on the team id in `localStorage`, but that is a
convenience, not a control. A new table needs a `GRANT` _and_ a policy; they
are independent gates.

**A permissive policy of `USING (true)` cancels every other policy on that
table.** Policies are OR'd. Three tables had one.

**The demo team is readable by everyone and writable by no one.** One team
carries `is_demo`. Each of `teams`, `players`, `matches` and `seasons` has a
SELECT policy scoped to it — scoped, because a policy saying true for anybody
says true for every row of every team. It has no owner and no members, so the
existing admin-only write policies already refuse every write; there is no
demo write policy to relax by accident. `team_members` gains nothing, so who
is in it stays as private as any other team. `e2e/demo-team.spec.ts` holds
that line.

**Views bypass RLS unless they set `security_invoker = on`.** A view runs as
its owner by default. All of ours set it; a new one must too.

**Permissions are unknown before the team loads.** `usePermission()` returns
`ready`. Guard on it — "unknown" is not "not allowed", and skipping this made
`/matches/create` redirect every visitor to the dashboard.

**Never edit an applied migration.** Add a new one. Regenerate
`lib/database.types.ts` afterwards with `npm run types:db`.

**Server components can't be imported by client components.** Anything calling
`supabaseServer()` (which imports `next/headers`) must be rendered in a page
and passed down as a prop.

## Architecture

Pages carry `"use client"` and fetch through TanStack Query against
`lib/supabase-browser.ts`. The server resolves the session and the theme in
`app/layout.tsx` so the first paint knows both, and `proxy.ts` gates the routes.

`app/(app)/` is the signed-in shell. `/login` sits outside it.

**Colours are semantic tokens**, defined once in `app/globals.css` and mapped
into Tailwind under `@theme inline` — `inline` because the values reference
custom properties, and without it flipping `[data-theme]` would change nothing.
Never write `bg-gray-900` or `text-green-400`: use `bg-surface`, `text-win`.
Win, draw and loss have tokens of their own because they are the app's whole
vocabulary and the raw Tailwind colours fail contrast on a white card.

**Charts can't use `var()`** — Recharts writes SVG presentation attributes.
Use `useChartTheme()`, which re-reads on theme change.

**Motion is `motion/react`**, and every animation must survive
`prefers-reduced-motion`. The e2e run forces it, so anything that only works
while animating will fail there.

## Where things live

|                         |                                                               |
| ----------------------- | ------------------------------------------------------------- |
| `lib/config.ts`         | Every tunable value. Points are NOT here — the views own them |
| `lib/elo.ts`            | The rating model, pure and tested                             |
| `lib/team-balance.ts`   | Splitting a group into two sides                              |
| `lib/recent-results.ts` | The W/D/L run over the squad's last few nights                |
| `lib/head-to-head.ts`   | How two players do together and against                       |
| `lib/player-stats.ts`   | The all-time record, read through `usePlayerRecords`          |
| `lib/avatars.ts`        | The avatar registry and what the `image` column can hold      |
| `proxy.ts`              | Session refresh and the auth gate                             |
| `supabase/migrations/`  | Schema; never edit an applied one                             |
| `tests/`                | Unit tests over the pure logic in `lib/`                      |
| `e2e/`                  | Playwright; `screenshots.spec.ts` is the visual record        |

## When unsure

Flag uncertainty rather than guessing — especially anything touching real user
data, migrations against the live project, or a deployment.

# What these apps share

They're all kept alike, so this part's the same in each. Change it in one and change it in the rest.

- **`npm run check` has to pass**: types, lint, formatting, dead code and unit tests. CI runs it, and on a pull request it also builds the site and runs the browser tests against the build (`npm run e2e`).
- **Something that compiles can still be wrong.** Look at any change people can see, on a phone-sized screen and in both light and dark.
- **Anything fetched is React Query's.** The client's made in `components/providers.tsx`. Components and hooks never call `fetch`, which the linter checks, and never keep their own loading or failed state for something they asked for.
- **Movement is Motion's**, from `motion/react`: anything that comes, goes, slides or changes. Use the transitions in `lib/motion.ts` before writing another. CSS keeps only what never stops, and small hover and press effects.
- **Everything respects reduced motion.** `MotionConfig` in `components/providers.tsx` does it for Motion. It drops movement and keeps fades, so anything that should be skipped altogether asks `useReducedMotion()`.
- **The React Compiler does the memoising.** Don't add `useMemo`, `useCallback` or `memo` to make something faster. It may read what a handler uses while it's drawing, so anything that might not be there has to say so in its type: `list.at(i)`, not `list[i]`.
- **Links are checked.** `href`s and `router.push` only take pages that exist. Anything built up from parts is typed `Route`, from `next`.
- **Every page is checked for accessibility**, light and dark, in `e2e/accessibility.spec.ts`. Add new pages to its list, and fix what it finds before thinking of turning a rule off.
- **Work out totals, don't store them.** If two things can disagree, sooner or later they will.
- **Nothing secret in the code or in a `NEXT_PUBLIC_` variable.**
- **Security headers are in `next.config.mjs`**, and are the same everywhere.
- **Comments say why**, and describe the code as it stands: no "previously", "was" or "this replaces", and no `NewThing` or `ThingV2`. Put one at the line it's about, not in a doc.
- **Docs don't repeat what the code knows**, like how many tests there are or which version something is. Those are wrong the moment somebody changes them.
- **Say what a thing is, and move on.** Whoever reads the site, a comment or a doc hasn't heard the objection it's answering, so don't answer it there.
- **British English, in plain words.**
- **A bug gets a test that would have caught it**, and tests check what something does, not how. A test that fails gets fixed, not skipped.
- **No leftovers**: commented-out code, `console.log`, or a `TODO` that doesn't say why.
- **Do what was asked.** If something else needs fixing, say so and leave it. If you're not sure, say that too.
- **Nothing in the code, commits or pull requests mentions AI tools.**
- **Committing, pushing or opening a pull request** follows `.claude/skills/pr/SKILL.md`.
