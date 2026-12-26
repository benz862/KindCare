import type { MetadataRoute } from "next";

import { brand } from "@/lib/copy";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/privacy", "/terms", "/sign-up", "/sign-in"],
      // Everything else is a private household space or an operational route.
      disallow: [
        "/api/",
        "/home",
        "/today",
        "/messages",
        "/moments",
        "/calendar",
        "/plan",
        "/people",
        "/notices",
        "/conversations",
        "/settings",
        "/onboarding",
        "/owner",
        "/invite/",
        "/setup/",
        "/auth/",
        "/reset-password",
        "/update-password",
      ],
    },
    sitemap: `${brand.siteUrl}/sitemap.xml`,
  };
}
