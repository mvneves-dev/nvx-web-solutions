<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Editable site content lives in the database (`site_settings` JSON per section, plus `services`, `faqs`, `testimonials`); defaults live in `src/lib/content.ts` / `src/lib/site.ts` and are merged shape-safely, so the site never breaks on missing or malformed saved data. Every visible text belongs to some section (incl. `pages` for menu/plans/steps/page tops and `legal`); a new section needs its key in both the `site_settings` key CHECK and the public-read policy.
- The root route loader (`getSiteContent` server fn, publishable key) loads all public content once; components read it with `useSiteContent()` and admin saves call `router.invalidate()` — SSR-friendly and one fetch per page.
- WhatsApp links/messages only via `src/lib/whatsapp.ts` + `useWhatsApp()` (configured number with fallback to NVX's) — keeps every button consistent.
- Every quote CTA goes to `/orcamento` (`?servico=` / `?pacote=` prefill); the form opens WhatsApp synchronously in the click and saves a copy to `contact_submissions` in the background — avoids popup blocking and never claims "sent".
- Storage buckets are private with admin-only reads; visitors get images through `/api/public/media/*` (site-media files, and portfolio images of published projects only) — stable URLs for logo/favicon without exposing bucket listings.
- Admin access = `user_roles` admin row, auto-granted by trigger to the owner email on confirmation; admin UI at `/admin` under `_authenticated`, writes go through RLS as the admin.
- Brand colors/effects are tokens + `@utility` classes in `src/styles.css` (`metal*` = silver brand accent); components never use raw color classes. The site is dark-only: no light theme or toggle.
- The logo is `src/assets/nvx-logo-dark.svg`, inlined via `NvxLogo` (`?raw`, ids namespaced per instance); pieces (`part="mark"` bag, `"wordmark"` name) are shown by re-framing the viewBox and omitting shapes, never by redrawing. The favicon `public/favicon.svg` reuses the bag paths only. Not admin-editable — the official mark must never be swapped for uploads or rasters.
- Brand images are Lovable CDN asset pointers in `src/assets/*.asset.json` (URLs mirrored in `src/lib/assets.ts`) — never hotlink another project's asset URLs, they only resolve on their own project.
- Motion lives in shared pieces: `Reveal` variants (scroll-in), `SplitWords` (CSS word reveal), `MotionLayer` (cursor ring, `.magnetic`, `.spotlight`, `.tilt`, scroll progress), `SmoothScroll` (Lenis, paused while a dialog locks the page). Under prefers-reduced-motion everything is off except the hero name animation (float, sheen, rings, particles) and the marquee, which stay on slower by owner request; pointer effects only run on fine pointers; `.preview-static` freezes them in admin previews.
- Database access rules are tested by `src/test/site-settings-access.test.ts`, which replays every `drizzle/migrations/*.sql` in in-memory Postgres (PGlite) with stubbed auth/storage — new RLS rules get a test there.
