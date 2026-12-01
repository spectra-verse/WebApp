import type { MetadataRoute } from "next";
import { ROUTES, absoluteUrl } from "@/lib/site/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((r) => ({
    url: absoluteUrl(r.path),
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
