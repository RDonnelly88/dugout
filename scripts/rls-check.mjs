/**
 * Who can see and change what, tried for real against the local Supabase.
 *
 *   npm run test:rls       needs `supabase start`
 *
 * It signs in as an admin, a viewer and somebody who's in neither's team, and
 * has each try what they shouldn't be able to do over the same API the app
 * uses. The rules are in the database, where the unit tests can't see them.
 *
 * Run it after any change to supabase/migrations/.
 */

import { execSync } from "node:child_process";

const DEMO = "0d000000-0000-4000-8000-000000000001";
const PASSWORD = "correct-horse-battery-staple";

let env;
try {
  env = JSON.parse(
    execSync("supabase status -o json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }),
  );
} catch {
  console.error("Local stack not running. Start it with `supabase start`.");
  process.exit(2);
}
const { API_URL: API, ANON_KEY: ANON, SERVICE_ROLE_KEY: SERVICE } = env;
if (!/^https?:\/\/(127\.0\.0\.1|localhost)/.test(API)) {
  console.error(`Refusing to run against a database that isn't local (${API}).`);
  process.exit(2);
}

let failed = 0;
function check(name, ok, got) {
  if (!ok) failed++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `: ${JSON.stringify(got)}`}`);
}

async function call(token, path, { method = "GET", body } = {}) {
  const response = await fetch(`${API}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: ANON,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: body && JSON.stringify(body),
  });
  const text = await response.text();
  return { ok: response.ok, status: response.status, body: text ? JSON.parse(text) : null };
}

/** A write that was refused, or went through and touched nothing. */
const refused = (r) => !r.ok || (Array.isArray(r.body) && r.body.length === 0);
/** A read that worked and had nothing in it, as being refused outright would hide a missing grant. */
const empty = (r) => r.ok && r.body.length === 0;

const made = [];
async function person(name) {
  const email = `${name}-${Date.now()}@example.test`;
  const headers = {
    apikey: SERVICE,
    Authorization: `Bearer ${SERVICE}`,
    "Content-Type": "application/json",
  };
  const created = await fetch(`${API}/auth/v1/admin/users`, {
    method: "POST",
    headers,
    body: JSON.stringify({ email, password: PASSWORD, email_confirm: true }),
  }).then((r) => r.json());
  const session = await fetch(`${API}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: ANON, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD }),
  }).then((r) => r.json());
  if (!session.access_token) {
    throw new Error(`Couldn't sign ${name} in: ${JSON.stringify(session)}`);
  }
  made.push(created.id);
  return { name: `the ${name}`, id: created.id, email, token: session.access_token };
}

const admin = await person("admin");
const viewer = await person("viewer");
const outsider = await person("outsider");

console.log("\nA team, and the people in it");
const started = await call(admin.token, "rpc/create_team_with_admin", {
  method: "POST",
  body: { team_name: "Access check" },
});
check("anybody can start a team", started.ok, started);
const team = started.body.team_id;

const mine = await call(admin.token, `team_members?team_id=eq.${team}&select=role`);
check("whoever starts it is its admin", mine.body[0]?.role === "admin", mine);

const joined = await call(viewer.token, "rpc/join_team", {
  method: "POST",
  body: { team_id_param: team },
});
check("somebody with its id can join", joined.body?.status === "joined", joined);
const place = await call(
  viewer.token,
  `team_members?team_id=eq.${team}&user_id=eq.${viewer.id}&select=id,role`,
);
check("and is only a viewer", place.body[0]?.role === "viewer", place);

const player = { name: "Ade", team_id: team };
const added = await call(admin.token, "players", { method: "POST", body: player });
check("the admin can add a player", added.ok, added);
const seen = await call(viewer.token, `players?team_id=eq.${team}`);
check("the viewer can see them", seen.body?.length === 1, seen);

console.log("\nMaking yourself an admin");
const claim = (who, id) =>
  call(who.token, "team_members", {
    method: "POST",
    body: { team_id: id, user_id: who.id, role: "admin" },
  });
for (const [what, result] of [
  ["somebody outside a team can't add themselves to it", await claim(outsider, team)],
  ["nor to the demo team", await claim(outsider, DEMO)],
  [
    "a viewer can't promote themselves",
    await call(viewer.token, `team_members?id=eq.${place.body[0].id}`, {
      method: "PATCH",
      body: { role: "admin" },
    }),
  ],
]) {
  check(what, refused(result), result);
}
await call(viewer.token, `team_members?id=eq.${place.body[0].id}`, { method: "DELETE" });
const back = await claim(viewer, team);
check("nor leave and come back as an admin", refused(back), back);
await call(viewer.token, "rpc/join_team", { method: "POST", body: { team_id_param: team } });

console.log("\nReading and changing what isn't yours");
for (const table of ["players", "matches", "seasons", "team_members"]) {
  const read = await call(outsider.token, `${table}?team_id=eq.${team}`);
  check(`an outsider sees none of its ${table}`, empty(read), read);
}
const others = await call(outsider.token, `teams?id=eq.${team}`);
check("nor the team itself", empty(others), others);

for (const who of [viewer, outsider]) {
  const writes = {
    add: await call(who.token, "players", { method: "POST", body: player }),
    change: await call(who.token, `players?team_id=eq.${team}`, {
      method: "PATCH",
      body: { name: "x" },
    }),
    delete: await call(who.token, `players?team_id=eq.${team}`, { method: "DELETE" }),
    rename: await call(who.token, `teams?id=eq.${team}`, { method: "PATCH", body: { name: "x" } }),
  };
  for (const [what, result] of Object.entries(writes)) {
    check(`${who.name} can't ${what}`, refused(result), result);
  }
}

const demo = await call(outsider.token, `players?team_id=eq.${DEMO}`);
check("everybody can look at the demo team", demo.body?.length > 0, demo);
// Sets what's there already, so the squad survives the day this goes through
const touched = await call(outsider.token, `players?team_id=eq.${DEMO}`, {
  method: "PATCH",
  body: { team_id: DEMO },
});
check("and nobody can change it", refused(touched), touched);

console.log("\nEmail addresses");
const list = await call(outsider.token, "profiles?select=id");
check(
  "an outsider sees only their own",
  list.body?.length === 1 && list.body[0].id === outsider.id,
  list,
);
const mates = await call(viewer.token, `profiles?select=id&id=eq.${admin.id}`);
check("a teammate can be seen", mates.body?.length === 1, mates);
const find = (who) =>
  call(who.token, "rpc/person_to_invite", {
    method: "POST",
    body: { team_uuid: team, email: outsider.email },
  });
const found = await find(admin);
check("an admin can find somebody to invite", found.body === outsider.id, found);
const invited = await call(admin.token, "team_members", {
  method: "POST",
  body: { team_id: team, user_id: found.body, role: "viewer" },
});
check("and add them", invited.ok, invited);
const nosy = await find(viewer);
check("a viewer can't", nosy.body === null, nosy);

console.log("\nSigned out");
for (const path of ["players", "teams", "profiles", "player_stats"]) {
  const read = await call(ANON, path);
  check(`${path} can't be read`, !read.ok, read);
}

for (const id of made) {
  await fetch(`${API}/rest/v1/teams?created_by=eq.${id}`, {
    method: "DELETE",
    headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
  }).then(() =>
    fetch(`${API}/auth/v1/admin/users/${id}`, {
      method: "DELETE",
      headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
    }),
  );
}

console.log(failed ? `\n${failed} failed\n` : "\nAll as it should be\n");
process.exit(failed ? 1 : 0);
