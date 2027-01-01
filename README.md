<p align="center">
  <img src="app/icon.svg" width="112" alt="The Dugout's icon: a turquoise dugout with a bench in it" />
</p>

<h1 align="center">The Dugout</h1>

<p align="center"><strong>A league table for your five-a-side.</strong></p>

<p align="center">
  <a href="https://the-dugout-fives.vercel.app"><img alt="Open the-dugout-fives.vercel.app" src="https://img.shields.io/badge/open-the--dugout--fives.vercel.app-0f766e?style=for-the-badge&logo=vercel&logoColor=white" /></a>
</p>

<p align="center">
  <a href="https://github.com/RDonnelly88/dugout/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/RDonnelly88/dugout/actions/workflows/ci.yml/badge.svg?branch=main" /></a>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-12302e?logo=nextdotjs&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-12302e?logo=react&logoColor=61dafb" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-12302e?logo=typescript&logoColor=3178c6" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-12302e?logo=tailwindcss&logoColor=38bdf8" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-12302e?logo=supabase&logoColor=3fcf8e" />
  <img alt="Tested with Vitest and Playwright" src="https://img.shields.io/badge/tested_with-Vitest_%26_Playwright-0f766e?logo=vitest&logoColor=white" />
</p>

<p align="center">
  <a href="https://the-dugout-fives.vercel.app"><img src=".github/home.png" width="720" alt="A team's home page: tonight's game, the last result, the table and the top rated" /></a>
</p>

---

Every result, every season, and who you actually play well with.

**Keeps the table.** Three points a win, one a draw. Standings order on points, then on games played, so
turning out more often breaks a tie in your favour, then on wins. Level records share a place, so two tied in
second are followed by a fourth.

**Rates everyone.** Elo, adapted for a team game: a side is rated at the mean of its players, and beating a
stronger team is worth more than beating a weaker one. Each result is settled on the night from the ratings
going in and never revisited. After that it only fades, the newest counting most, so a hot spell two years ago
stops propping anybody up. A win's a win, by one goal or by nine.

**Picks the sides.** Say who turned up, then choose how to split them: a straight shuffle, evenly by rating,
down the league table (first, third, fifth against second, fourth, sixth) or by hand. The rated splits show
the gap they would leave between the two teams before you commit, and the cards are dealt out one at a time.

**Finds out who works together.** The line-up lab takes any two to five players and shows their record on the
same side, how the rest of them do with each one missing, and who would complete the set, over all time, a
season, the last few weeks or any dates you pick. The squad web draws everybody at once: a line for every pair
who have shared a side, green where they took more points a game together than the squad's average and red
where fewer. A player's chemistry does the same from their side: who they take the most points with, and who
they come unstuck against.

**And, for anybody who wants it, against the odds.** Before every match the ratings give each side a chance of
winning; added up over a player's games, those chances are their expected wins, or xW. Winning more than your
xW means you are doing better than the sides you were picked into should have, and the app says plainly
whether the gap is more than luck would explain. Every record above has the same games against the odds a tap
away.

**Compares any two players.** Rating, record and points per game side by side, then how they do on the same
team and how they do against each other.

**Tracks results and shape.** Last five results, current rank, and a chart of where everyone sat in the table
after every match of the season.

**Runs seasons.** A season has a start, an end and a champion. Matches count towards the table once they're
marked complete, so a fixture entered on Tuesday doesn't move anything until it's played.

**Wraps them up.** Every player gets their season as a story to tap through: their record and place, how they
moved up the table, their rating, their best partnership and nemesis, everybody they played with, and how they
did against the odds. There's a picture of it to send to the group.

**Keeps groups apart.** A team owns its own players, matches and seasons. Members are admins, who can change
things, or viewers, who can't. Share the team's code and someone can add themselves, as a viewer.

**Lets you take it with you.** The results download as a spreadsheet.

## How it works

Postgres and sign-in come from Supabase. The site runs in London, next to the database.

**Nothing is counted twice.** A player's record, their rating and their recent results are worked out from the
matches every time, so correcting a scoreline from last month re-rates everything after it and no two screens
can disagree about the same player.

**Standings are computed in Postgres.** `player_stats`, `season_player_stats` and `season_champions` are views
over matches and players, so the points formula lives in one place and can't drift between the leaderboard,
the champion and the charts.

**The database decides who sees what.** Row-level security scopes every table, and every view, to the teams
you belong to. The public key in the browser reads nothing on its own.

**Sign in three ways.** Password, an emailed link, or a passkey. Sessions are resolved on the server and
refreshed by a proxy on every request, so a page renders knowing who you are.

**Light and dark.** The choice is kept on your account and applied before the page is drawn.

## Running it

```bash
npm install
cp .env.local.example .env.local   # then fill in the two Supabase values
npm run dev
```

```bash
npm run check       # types, lint, formatting, dead code, unit tests
npm run test:rls    # who can see and change what
npm run e2e         # browser tests, on a desktop and a phone
npm run e2e:shots   # screenshots of every page, into e2e/screenshots/
```

Everything after `check` needs a database on your own machine with the demo squad in it. [SETUP](SETUP.md)
says how.

## Layout

|                                             |                                                    |
| ------------------------------------------- | -------------------------------------------------- |
| `app/`, `components/`, `hooks/`             | The site                                           |
| `lib/elo.ts`, `lib/expected-wins.ts`        | The ratings, and results against the odds          |
| `lib/team-picker.ts`, `lib/team-balance.ts` | Picking the sides                                  |
| `lib/lineup.ts`, `lib/squad-web.ts`         | Who works together                                 |
| `lib/season-wrap.ts`, `lib/season-story.ts` | A season as a story                                |
| `lib/db.ts`                                 | Everything read from the database or written to it |
| `lib/config.ts`                             | The numbers worth changing                         |
| `lib/motion.ts`                             | How things move, with Motion                       |
| `contexts/`                                 | Who's signed in, and which team they're looking at |
| `supabase/migrations/`                      | The tables, the views, and who can see them        |

## Deploying

Vercel deploys `main`. It needs the two Supabase values from `.env.local.example`, and migrations are pushed
by hand. [DEPLOY](DEPLOY.md) has the steps.
