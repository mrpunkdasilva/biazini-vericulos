import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://biaziniveiculos.com.br",
      lastModified: new Date("2026-12-21"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://biaziniveiculos.com.br/estoque",
      lastModified: new Date("2026-12-21"),
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];
}
