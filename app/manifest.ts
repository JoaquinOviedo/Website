import type { MetadataRoute } from "next";
import { withBasePath } from "@/lib/basePath";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Joaquín Oviedo — Software Developer",
    short_name: "Joaquín Oviedo",
    description: "Portfolio profesional bilingüe de Joaquín Oviedo.",
    start_url: withBasePath("/es"),
    display: "standalone",
    background_color: "#f1f4f8",
    theme_color: "#101722",
    icons: [
      {
        src: withBasePath("/images/joaquin-oviedo-mark-light.svg"),
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
