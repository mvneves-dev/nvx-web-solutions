import { createFileRoute } from "@tanstack/react-router";

// Public image delivery for the site. Storage buckets are private and not readable by visitors;
// this route serves only:
//   /api/public/media/<file>            -> images uploaded in the admin panel ("site-media")
//   /api/public/media/portfolio/<file>  -> images of *published* portfolio projects
// Only image files with generated names are served; SVG is excluded on purpose.
const SAFE_NAME = /^[a-z0-9-]{8,64}\.(png|jpe?g|webp|gif|avif|ico)$/i;
const TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  ico: "image/x-icon",
};

const notFound = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const parts = (params._splat ?? "").split("/");
        const isPortfolio = parts.length === 2 && parts[0] === "portfolio";
        const name = isPortfolio ? parts[1] : parts.length === 1 ? parts[0] : undefined;
        if (!name || !SAFE_NAME.test(name)) return notFound();

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        if (isPortfolio) {
          const { data: project } = await supabaseAdmin
            .from("portfolio_projects")
            .select("id")
            .eq("image_path", name)
            .eq("published", true)
            .limit(1)
            .maybeSingle();
          if (!project) return notFound();
        }

        const bucket = isPortfolio ? "portfolio" : "site-media";
        const { data, error } = await supabaseAdmin.storage.from(bucket).download(name);
        if (error || !data) return notFound();

        const ext = name.split(".").pop()?.toLowerCase() ?? "";
        return new Response(data, {
          headers: {
            "Content-Type": TYPES[ext] ?? "application/octet-stream",
            "Cache-Control": isPortfolio ? "public, max-age=3600" : "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
