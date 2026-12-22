import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/vendedor", "/api/"],
    },
    sitemap: "https://biaziniveiculos.com.br/sitemap.xml",
  };
}
