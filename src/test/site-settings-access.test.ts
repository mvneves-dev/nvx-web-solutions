// @vitest-environment node
/**
 * Runs the real database migrations in an in-memory Postgres and checks the
 * site_settings access rules: visitors read only public sections, admins read and edit everything.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const PUBLIC_SECTIONS = ["about", "branding", "company", "contact", "footer", "home", "legal", "pages", "quote", "seo"];
const ADMIN_ID = "00000000-0000-0000-0000-00000000a001";
const MEMBER_ID = "00000000-0000-0000-0000-00000000b002";

// Minimal stand-ins for the platform-managed parts the migrations reference.
const PLATFORM_STUBS = `
  CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN;
  CREATE SCHEMA auth; CREATE SCHEMA storage;
  GRANT USAGE ON SCHEMA public, auth, storage TO anon, authenticated, service_role;
  CREATE TABLE auth.users (id uuid PRIMARY KEY, email text, email_confirmed_at timestamptz);
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
    $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated;
  CREATE TABLE storage.objects (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bucket_id text, name text, owner uuid);
  ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
`;

let db: PGlite;

type Who = { role: "anon" } | { role: "authenticated"; userId: string };
const visitor: Who = { role: "anon" };
const admin: Who = { role: "authenticated", userId: ADMIN_ID };
const member: Who = { role: "authenticated", userId: MEMBER_ID };

/** Runs one statement as a visitor or signed-in user, the way the site's requests do. */
async function as<T>(who: Who, sql: string, params: unknown[] = []) {
  await db.exec("RESET ROLE");
  await db.query("SELECT set_config('request.jwt.claim.sub', $1, false)", [
    who.role === "authenticated" ? who.userId : "",
  ]);
  await db.exec(`SET ROLE ${who.role}`);
  try {
    return await db.query<T>(sql, params);
  } finally {
    await db.exec("RESET ROLE");
  }
}

async function readableKeys(who: Who) {
  const res = await as<{ key: string }>(who, "SELECT key FROM public.site_settings ORDER BY key");
  return res.rows.map((r) => r.key);
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(PLATFORM_STUBS);
  const dir = path.resolve(__dirname, "../../drizzle/migrations");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(path.join(dir, file), "utf8"));
  }
  // One row per public section, plus a hidden one. The table only accepts the public keys today,
  // so the constraint is lifted here to prove any future private section stays hidden from visitors.
  await db.exec("ALTER TABLE public.site_settings DROP CONSTRAINT IF EXISTS site_settings_key_check");
  for (const key of [...PUBLIC_SECTIONS, "internal_notes"]) {
    await db.query("INSERT INTO public.site_settings (key, value) VALUES ($1, $2)", [key, { title: key }]);
  }
  await db.query("INSERT INTO auth.users (id, email) VALUES ($1, 'admin@test.dev'), ($2, 'member@test.dev')", [
    ADMIN_ID,
    MEMBER_ID,
  ]);
  await db.query("INSERT INTO public.user_roles (user_id, role) VALUES ($1, 'admin')", [ADMIN_ID]);
}, 60_000);

afterAll(async () => {
  await db?.close();
});

describe("site settings access", () => {
  it("lets visitors read every public section", async () => {
    expect(await readableKeys(visitor)).toEqual(PUBLIC_SECTIONS);
  });

  it("hides non-public sections from visitors", async () => {
    expect(await readableKeys(visitor)).not.toContain("internal_notes");
  });

  it("hides non-public sections from signed-in users who are not admins", async () => {
    expect(await readableKeys(member)).toEqual(PUBLIC_SECTIONS);
  });

  it("blocks visitors from creating, changing or deleting settings", async () => {
    await expect(as(visitor, "INSERT INTO public.site_settings (key, value) VALUES ('home2', '{}')")).rejects.toThrow(
      /permission denied/,
    );
    await expect(as(visitor, "UPDATE public.site_settings SET value = '{}' WHERE key = 'home'")).rejects.toThrow(
      /permission denied/,
    );
    await expect(as(visitor, "DELETE FROM public.site_settings WHERE key = 'home'")).rejects.toThrow(
      /permission denied/,
    );
  });

  it("blocks signed-in non-admins from changing settings", async () => {
    await expect(
      as(member, "INSERT INTO public.site_settings (key, value) VALUES ('extra', '{}')"),
    ).rejects.toThrow(/row-level security/);
    const updated = await as(member, "UPDATE public.site_settings SET value = '{\"title\":\"x\"}' WHERE key = 'home'");
    expect(updated.affectedRows).toBe(0);
    const deleted = await as(member, "DELETE FROM public.site_settings WHERE key = 'home'");
    expect(deleted.affectedRows).toBe(0);
  });

  it("lets admins read every section, including non-public ones", async () => {
    expect(await readableKeys(admin)).toEqual([...PUBLIC_SECTIONS, "internal_notes"].sort());
  });

  it("lets admins create, edit and delete settings", async () => {
    await as(admin, "INSERT INTO public.site_settings (key, value) VALUES ('admin_test', '{\"a\":1}')");
    const updated = await as(admin, "UPDATE public.site_settings SET value = '{\"title\":\"Novo\"}' WHERE key = 'home'");
    expect(updated.affectedRows).toBe(1);
    const home = await as<{ value: { title: string } }>(admin, "SELECT value FROM public.site_settings WHERE key = 'home'");
    expect(home.rows[0]?.value.title).toBe("Novo");
    const deleted = await as(admin, "DELETE FROM public.site_settings WHERE key = 'admin_test'");
    expect(deleted.affectedRows).toBe(1);
  });
});

describe("admin access", () => {
  it("is granted only to mvneves.dev@gmail.com, once the e-mail is confirmed", async () => {
    const owner = "00000000-0000-0000-0000-00000000c003";
    const stranger = "00000000-0000-0000-0000-00000000d004";
    await db.query("INSERT INTO auth.users (id, email) VALUES ($1, 'mvneves.dev@gmail.com'), ($2, 'outra@pessoa.com')", [
      owner,
      stranger,
    ]);
    const roles = async (id: string) =>
      (await db.query<{ role: string }>("SELECT role FROM public.user_roles WHERE user_id = $1", [id])).rows;

    expect(await roles(owner)).toEqual([]);
    await db.query("UPDATE auth.users SET email_confirmed_at = now() WHERE id IN ($1, $2)", [owner, stranger]);
    expect(await roles(owner)).toEqual([{ role: "admin" }]);
    expect(await roles(stranger)).toEqual([]);
  });
});
