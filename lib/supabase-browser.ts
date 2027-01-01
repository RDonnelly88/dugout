import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "./database.types";
import { env } from "./env";

/**
 * Browser Supabase client, typed from the generated schema so query results
 * carry real column types. Regenerate `database.types.ts` after every
 * migration — `npm run types:db`.
 *
 * One instance for the whole app: `createBrowserClient` stores the session in
 * cookies, and two clients would each hold their own refresh timer against the
 * same session.
 */
export const supabase = createBrowserClient<Database>(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  {
    // Passkeys sit behind an opt-in flag while the API is in beta. Without it
    // `signInWithPasskey`, `registerPasskey` and every `auth.passkey.*` method
    // throw at call time rather than failing to typecheck, so the flag and the
    // calls have to be kept together.
    auth: { experimental: { passkey: true } },
  },
);
