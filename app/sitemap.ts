import type { MetadataRoute } from "next";
import { doctors } from "@/lib/data/doctors";
import { services } from "@/lib/data/services";
import { posts } from "@/lib/data/posts";
import { legalPages } from "@/lib/data/legal";
import { platformAgents } from "@/lib/data/platform";
import { SITE_URL } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: Array<{
    path: string;
    priority: number;
    changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
  }> = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/services", priority: 0.9, changeFrequency: "monthly" },
    { path: "/doctors", priority: 0.9, changeFrequency: "monthly" },
    { path: "/book", priority: 0.95, changeFrequency: "weekly" },
    { path: "/new-patients", priority: 0.8, changeFrequency: "monthly" },
    { path: "/insurance-billing", priority: 0.8, changeFrequency: "monthly" },
    { path: "/telehealth", priority: 0.75, changeFrequency: "monthly" },
    { path: "/patient-portal", priority: 0.6, changeFrequency: "monthly" },
    { path: "/about", priority: 0.7, changeFrequency: "yearly" },
    { path: "/contact", priority: 0.8, changeFrequency: "yearly" },
    { path: "/resources", priority: 0.7, changeFrequency: "weekly" },
    { path: "/faq", priority: 0.7, changeFrequency: "monthly" },
    { path: "/careers", priority: 0.5, changeFrequency: "monthly" },
    { path: "/platform", priority: 0.9, changeFrequency: "monthly" },
    { path: "/platform/agents", priority: 0.85, changeFrequency: "monthly" },
    { path: "/platform/security", priority: 0.7, changeFrequency: "monthly" },
    { path: "/platform/book-demo", priority: 0.8, changeFrequency: "monthly" },
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...services.map((service) => ({
      url: `${SITE_URL}/services/${service.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...doctors.map((doctor) => ({
      url: `${SITE_URL}/doctors/${doctor.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/resources/${post.slug}`,
      lastModified: new Date(`${post.date}T12:00:00`),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    ...platformAgents.map((agent) => ({
      url: `${SITE_URL}/platform/agents/${agent.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
    ...legalPages.map((page) => ({
      url: `${SITE_URL}/${page.slug}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];
}
