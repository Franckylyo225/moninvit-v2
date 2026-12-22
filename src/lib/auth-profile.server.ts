import { sql } from "drizzle-orm";
import { db } from "@/db/index.server";

type Meta = {
  given_name?: unknown;
  family_name?: unknown;
  full_name?: unknown;
  name?: unknown;
};

const clean = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 120) : null);

/**
 * Profil complété depuis `auth.users` (voir syncOwnProfileFromAuth). Rend
 * `isNew` quand le compte a été créé il y a moins de deux minutes, pour que
 * le retour de Google sache qu'il s'agit d'une inscription.
 */
export async function syncProfileFromAuth(userId: string) {
  const rows = (await db.execute(sql`
    select email, raw_user_meta_data as meta,
           created_at > now() - interval '2 minutes' as is_new
    from auth.users where id = ${userId}
  `)) as unknown as Array<{ email: string | null; meta: Meta | null; is_new: boolean }>;
  const row = rows[0];
  if (!row) return { ok: false as const, isNew: false, email: null, firstName: null };
  const { email, meta, is_new } = row;

  const full = clean(meta?.full_name) ?? clean(meta?.name);
  const first = clean(meta?.given_name) ?? (full ? full.split(/\s+/)[0] : null);
  const last = clean(meta?.family_name);

  await db.execute(sql`
    insert into public.profiles (id, email, display_name, user_first_name, user_last_name)
    values (${userId}, ${email}, ${full}, ${first}, ${last})
    on conflict (id) do update set
      email = coalesce(profiles.email, excluded.email),
      display_name = coalesce(nullif(profiles.display_name, ''), excluded.display_name),
      user_first_name = coalesce(nullif(profiles.user_first_name, ''), excluded.user_first_name),
      user_last_name = coalesce(nullif(profiles.user_last_name, ''), excluded.user_last_name)
  `);
  return { ok: true as const, isNew: Boolean(is_new), email, firstName: first };
}
