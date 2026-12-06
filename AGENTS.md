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
- Site content is bundled from `src/content/*.json`, with shape-safe defaults in `src/lib/content.ts` and `src/lib/site.ts`. Public data is maintained in the repository.
- The root route loads local site content once; components read it through `useSiteContent()`.
- WhatsApp links/messages only via `src/lib/whatsapp.ts` + `useWhatsApp()` (configured number with fallback to NVX's) — keeps every button consistent.
- Every quote CTA goes to `/orcamento` (`?servico=` / `?pacote=` prefill); the form validates input and opens WhatsApp with a prepared message, without storing submissions.
- Static images belong in `public/images/` and are served with Vite?s base path.
- The static site is a Vite + React SPA for GitHub Pages; route base path is `/nvx-web-solutions/` and `dist/404.html` provides the SPA fallback.
- Brand colors/effects are tokens + `@utility` classes in `src/styles.css` (`metal*` = silver brand accent); components never use raw color classes. The site is dark-only: no light theme or toggle.
- The logo is `src/assets/nvx-logo-dark.svg`, inlined via `NvxLogo` (`?raw`, ids namespaced per instance); pieces (`part="mark"` bag, `"wordmark"` name) are shown by re-framing the viewBox and omitting shapes, never by redrawing. The favicon `public/favicon.svg` reuses the bag paths only. Not admin-editable — the official mark must never be swapped for uploads or rasters.
- Use local image files in `public/images/` for assets required by the published static site.
- Motion lives in shared pieces: `Reveal` variants (scroll-in), `SplitWords` (CSS word reveal), `MotionLayer` (cursor ring, `.magnetic`, `.spotlight`, `.tilt`, scroll progress), `SmoothScroll` (Lenis, paused while a dialog locks the page). Under prefers-reduced-motion everything is off except the hero name animation (float, sheen, rings, particles) and the marquee, which stay on slower by owner request; pointer effects only run on fine pointers; `.preview-static` freezes them in admin previews.
