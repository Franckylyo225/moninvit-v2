import { SITE_ORIGIN } from "@/lib/site-origin";
import { sql } from "drizzle-orm";
import { db } from "@/db/index.server";
import { WHATSAPP_BUSINESS_NUMBER } from "@/lib/support-contact";

/**
 * Données de la page Réglages du back-office (maquette A19).
 *
 * Tout est lu, rien n'est supposé : l'équipe vient de `user_roles` et
 * d'`auth.users`, l'état des intégrations de la présence des clés côté
 * serveur. Aucune valeur secrète ne sort d'ici, seulement « configurée ou non ».
 *
 * Server-only.
 */

type Row = Record<string, unknown>;
const rows = async <T extends Row>(q: ReturnType<typeof sql>) => (await db.execute(q)) as unknown as T[];

/** Rôles qui ouvrent le back-office (même liste que `admin-role.server`). */
const ADMIN_ROLES = ["admin", "owner"];

export type TeamMember = {
  userId: string;
  email: string | null;
  name: string | null;
  roles: string[];
  lastSignInAt: string | null;
  providers: string[];
};

export async function readTeam(): Promise<TeamMember[]> {
  const list = await rows<{
    user_id: string;
    email: string | null;
    name: string | null;
    roles: string[];
    last_sign_in_at: string | null;
    providers: string[] | null;
  }>(sql`
    select r.user_id,
           coalesce(u.email, p.email) as email,
           nullif(trim(concat_ws(' ', p.user_first_name, p.user_last_name)), '') as name,
           array_agg(r.role::text order by r.role::text) as roles,
           u.last_sign_in_at,
           array(select jsonb_array_elements_text(coalesce(u.raw_app_meta_data->'providers', '[]'::jsonb))) as providers
      from user_roles r
      left join auth.users u on u.id = r.user_id
      left join profiles p on p.id = r.user_id
     where r.role::text in ('admin', 'owner', 'moderator')
     group by r.user_id, u.email, p.email, p.user_first_name, p.user_last_name, u.last_sign_in_at, u.raw_app_meta_data
     order by u.last_sign_in_at desc nulls last`);
  return list.map((r) => ({
    userId: r.user_id,
    email: r.email,
    name: r.name,
    roles: r.roles,
    lastSignInAt: r.last_sign_in_at,
    providers: r.providers ?? [],
  }));
}

const configured = (name: string) => Boolean((process.env[name] ?? "").trim());

export function readSystemStatus() {
  const siteUrl = (process.env.SITE_URL ?? "").trim();
  return {
    payments: {
      paystack: configured("PAYSTACK_SECRET_KEY"),
      activationSecret: configured("PAYMENT_ACTIVATION_SECRET"),
    },
    mail: {
      resend: configured("RESEND_API_KEY"),
      from: "MonInvit <noreply@moninvit.com>",
      replyTo: "bonjour@moninvit.com",
      siteUrl: siteUrl || null,
      siteUrlFallback: SITE_ORIGIN,
    },
    integrations: {
      whatsapp: WHATSAPP_BUSINESS_NUMBER,
    },
  };
}

/** Accorde le rôle admin au compte qui porte cette adresse. */
export async function grantAdminByEmail(email: string) {
  const [user] = await rows<{ id: string }>(
    sql`select id from auth.users where lower(email) = lower(${email.trim()}) limit 1`,
  );
  if (!user) throw new Error("Aucun compte MonInvit n'utilise cette adresse. La personne doit d'abord créer son compte.");
  await db.execute(sql`insert into user_roles (user_id, role) values (${user.id}, 'admin') on conflict do nothing`);
  return { ok: true, userId: user.id };
}

/** Retire l'accès au back-office. Jamais à soi-même, jamais au dernier administrateur. */
export async function revokeAdmin(actorId: string, userId: string) {
  if (actorId === userId) throw new Error("Vous ne pouvez pas retirer votre propre accès.");
  const [owner] = await rows<{ x: number }>(
    sql`select 1 as x from user_roles where user_id = ${userId} and role::text = 'owner' limit 1`,
  );
  if (owner) throw new Error("L'accès du propriétaire ne se retire pas depuis le back-office.");
  const [{ n }] = await rows<{ n: number }>(sql`
    select count(distinct user_id)::int as n from user_roles
     where role::text in ('admin', 'owner') and user_id <> ${userId}`);
  if (n < 1) throw new Error("Il doit rester au moins un administrateur.");
  await db.execute(sql`delete from user_roles where user_id = ${userId} and role::text = 'admin'`);
  return { ok: true };
}

/* ------------------------------------------------------------ mon profil --- */

export async function readMyProfile(userId: string) {
  const [r] = await rows<{
    email: string | null;
    first_name: string | null;
    last_name: string | null;
    providers: string[] | null;
    roles: string[] | null;
    created_at: string | null;
    last_sign_in_at: string | null;
  }>(sql`
    select coalesce(u.email, p.email) as email,
           p.user_first_name as first_name,
           p.user_last_name as last_name,
           array(select jsonb_array_elements_text(coalesce(u.raw_app_meta_data->'providers', '[]'::jsonb))) as providers,
           array(select role::text from user_roles where user_id = ${userId}) as roles,
           u.created_at,
           u.last_sign_in_at
      from auth.users u
      left join profiles p on p.id = u.id
     where u.id = ${userId}`);
  if (!r) throw new Error("Compte introuvable.");
  return {
    email: r.email,
    firstName: r.first_name ?? "",
    lastName: r.last_name ?? "",
    providers: r.providers ?? [],
    isOwner: (r.roles ?? []).includes("owner"),
    roles: (r.roles ?? []).filter((x) => ADMIN_ROLES.includes(x) || x === "moderator"),
    createdAt: r.created_at,
    lastSignInAt: r.last_sign_in_at,
  };
}

export async function saveMyProfile(userId: string, firstName: string, lastName: string) {
  const f = firstName.trim() || null;
  const l = lastName.trim() || null;
  await db.execute(sql`
    insert into profiles (id, user_first_name, user_last_name)
    values (${userId}, ${f}, ${l})
    on conflict (id) do update set user_first_name = excluded.user_first_name,
                                   user_last_name = excluded.user_last_name`);
  return { ok: true };
}
