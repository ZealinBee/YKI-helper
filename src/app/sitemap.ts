import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import {
  CATEGORY_ORDER,
  SPEAKING_TASKS,
  categoryPath,
  taskPath,
} from "@/lib/speaking-tasks";

// Every indexable page: the practice app, the guide, the four task-type hubs
// and one page per task. Sign-in and the personal history are noindex and
// left out.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/speaking"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/yki-speaking-test"), changeFrequency: "monthly", priority: 0.9 },
    ...CATEGORY_ORDER.map((c) => ({
      url: absoluteUrl(categoryPath(c)),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...SPEAKING_TASKS.map((t) => ({
      url: absoluteUrl(taskPath(t)),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: absoluteUrl("/mock-exam"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/pricing"), changeFrequency: "monthly", priority: 0.5 },
    { url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/tos"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
