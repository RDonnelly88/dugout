<div align="center">

<img src="app/icon.svg" width="112" alt="The Dugout's icon: a turquoise dugout with a bench in it" />

# The Dugout

**A league table for your five-a-side.**

Every result, every season, and who you actually play well with.

[![CI](https://github.com/RDonnelly88/dugout/actions/workflows/ci.yml/badge.svg)](https://github.com/RDonnelly88/dugout/actions/workflows/ci.yml)
[![Live](https://img.shields.io/badge/live-the--dugout--fives.vercel.app-000?logo=vercel&logoColor=white)](https://the-dugout-fives.vercel.app)

[![Next.js](https://img.shields.io/badge/Next.js_16-000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React_19-087EA4?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind](https://img.shields.io/badge/Tailwind_4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com)

</div>

---

## What it does

**Keeps the table.** Three points a win, one a draw. Standings order on points,
then on games played — turning out more often breaks a tie in your favour —
then on wins. Level records share a place, so two tied in second are followed
by a fourth.

**Rates everyone.** Elo, adapted for a team game: a side is rated at the mean
of its players, and beating a stronger team is worth more than beating a weaker
one. Each result is settled on the night from the ratings going in and never
revisited; after that it only fades, the newest counting most and old ones
dropping out, so a hot spell two years ago stops propping anybody up. A win is a win — a nine-nil is one team having a night,
not nine times the evidence of a one-nil.

**Picks the sides.** Say who turned up, then choose how to split them: a
straight shuffle, evenly by rating, down the league table (first, third, fifth
against second, fourth, sixth) or by hand. The rated splits show the gap they
would leave between the two teams before you commit, and the cards are dealt
out one at a time.

**Finds out who works together.** The line-up lab takes any two to five
players and shows their record on the same side, how the rest of them do with
each one missing, and who would complete the set — over all time, a season, the
last few weeks or any dates you pick. The squad web draws everybody at once: a
line for every pair who have shared a side, green where they took more points a
game together than the squad's average and red where fewer. A player's
chemistry does the same from their side: who they take the most points with,
and who they come unstuck against.

**And, for anybody who wants it, against the odds.** Before every match the
ratings give each side a chance of winning; added up over a player's games,
those chances are their expected wins, or xW. Winning more than your xW means
you are doing better than the sides you were picked into should have, and the
app says plainly whether the gap is more than luck would explain. Every record
above has the same games against the odds a tap away.

**Compares any two players.** Rating, record and points per game side by side —
then the half a league table can never show: how they do on the same team, and
how they do against each other.

**Tracks results and shape.** Last five results, current rank, and a chart of
where everyone sat in the table after every match of the season.

**Runs seasons.** A season has a start, an end and a champion. Matches count
towards the table once they're marked complete, so a fixture entered on Tuesday
doesn't move anything until it's played.

**Wraps them up.** Every player gets their season as a story to tap through —
their record and place, how they moved up the table, their rating, their best
partnership and nemesis, their web of everybody they played with, and one card
on how they did against the odds — and a picture of it to send to the group.

**Keeps groups apart.** A team owns its own players, matches and seasons.
Members are admins, who can change things, or viewers, who can't. Share the
team's code and someone can add themselves.

---

## How it works

Next on the App Router with React 19 and Tailwind 4, Postgres and auth from
Supabase, deployed to Vercel with functions in London — the same region as the
database, so a query doesn't cross an ocean to answer.

**Nothing is counted twice.** A player's record, their rating and their recent
results are all derived from the matches, every time. Nothing caches a tally, so
correcting a scoreline from last month re-rates everything after it and no two
screens can disagree about the same player.

**Standings are computed in Postgres.** `player_stats`, `season_player_stats`
and `season_champions` are views over matches and players, so the points
formula lives in one place and can't drift between the leaderboard, the
champion and the charts.

**Row-level security is the security model**, not a layer on top of it. Every
table is scoped to the teams you belong to, and the views enforce it too rather
than trusting the client to filter. The anon key ships in the browser bundle
because it's meant to — it reads nothing on its own.

**Sign in three ways.** Password, an emailed link, or a passkey. Sessions are
resolved on the server and refreshed by a proxy on every request, so a page
renders knowing who you are instead of flashing a spinner first.

**Two themes.** Colours are semantic tokens — `bg-surface`, `text-win` — so one
class serves light and dark. The choice is stored on your account and applied
before first paint, so there's no flash of the wrong one.

---

## Running it

```bash
nvm use
npm install
cp .env.local.example .env.local   # fill in two Supabase values
npm run dev
```

```bash
npm run check      # typecheck → lint → format → dead code → tests
npm run e2e:shots  # photograph every page, then look at them
```

[SETUP](SETUP.md) covers local development, the seeded demo squad and the
database. [DEPLOY](DEPLOY.md) covers shipping it. [AGENTS](AGENTS.md) is the
house style.
