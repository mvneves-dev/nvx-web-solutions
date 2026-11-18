import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

type OrderedTable = "services" | "faqs" | "testimonials" | "portfolio_projects";

/** Saves a new display order (1..n) for the given ids. */
export async function persistOrder(table: OrderedTable, ids: string[]): Promise<boolean> {
  const results = await Promise.all(
    ids.map((id, i) => supabase.from(table as "services").update({ sort_order: i + 1 }).eq("id", id)),
  );
  return results.every((r) => !r.error);
}

export function moveId(ids: string[], index: number, dir: -1 | 1): string[] | null {
  const target = index + dir;
  if (target < 0 || target >= ids.length) return null;
  const next = [...ids];
  const [item] = next.splice(index, 1);
  if (item === undefined) return null;
  next.splice(target, 0, item);
  return next;
}

/** Refreshes an admin list and the public site content after a change. */
export function useRefreshSite() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useCallback(
    async (...keys: string[][]) => {
      await Promise.all(keys.map((k) => queryClient.invalidateQueries({ queryKey: k })));
      await router.invalidate();
    },
    [queryClient, router],
  );
}

export const isHttpsUrl = (v: string) => /^https:\/\/[^\s]+\.[^\s]+$/i.test(v.trim());
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
