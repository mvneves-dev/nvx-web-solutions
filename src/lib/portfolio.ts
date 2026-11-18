import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type PortfolioRow = Tables<"portfolio_projects">;
export type PortfolioProject = PortfolioRow & { src: string | null };

export const PORTFOLIO_BUCKET = "portfolio";

/** Public pages: uploaded images go through the site's media route (published projects only). */
export function withPublicImageUrls(rows: PortfolioRow[]): PortfolioProject[] {
  return rows.map((r) => ({
    ...r,
    src: r.image_path ? `/api/public/media/portfolio/${r.image_path}` : r.image_url || null,
  }));
}

/** Admin panel: signed links also work for hidden projects (storage reads are admin-only). */
export async function withAdminImageUrls(rows: PortfolioRow[]): Promise<PortfolioProject[]> {
  const paths = rows.map((r) => r.image_path).filter((p): p is string => !!p);
  const signed = new Map<string, string>();
  if (paths.length > 0) {
    const { data } = await supabase.storage.from(PORTFOLIO_BUCKET).createSignedUrls(paths, 60 * 60);
    for (const item of data ?? []) {
      if (item.path && item.signedUrl) signed.set(item.path, item.signedUrl);
    }
  }
  return rows.map((r) => ({
    ...r,
    src: (r.image_path && signed.get(r.image_path)) || r.image_url || null,
  }));
}

export const publicPortfolioQuery = queryOptions({
  queryKey: ["portfolio", "public"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("portfolio_projects")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return withPublicImageUrls(data ?? []);
  },
  staleTime: 60_000,
});
