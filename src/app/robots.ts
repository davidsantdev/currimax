import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Resultados são privados; API e checkout não devem ser indexados.
        disallow: ["/api/", "/resultado/", "/pagamento/"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
