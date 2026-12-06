import { queryOptions } from "@tanstack/react-query";
import projects from "@/content/portfolio.json";

export interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  description: string;
  image_url: string | null;
  image_path: string | null;
  is_demo: boolean;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  project_url: string | null;
  src: string | null;
}

const publicProjects: PortfolioProject[] = projects.map((project) => ({
  ...project,
  src: project.image_url || null,
}));

/** Published portfolio entries bundled with the static site. */
export const publicPortfolioQuery = queryOptions({
  queryKey: ["portfolio", "public"],
  queryFn: async () => publicProjects,
  staleTime: Infinity,
});
