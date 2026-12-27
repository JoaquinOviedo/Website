import { Portfolio } from "@/components/Portfolio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  locale: "es",
  paths: { es: "/es", en: "/en" },
  title: "Joaquín Oviedo · Software Developer",
  description: "Portfolio de Joaquín Oviedo: Power Platform, desarrollo con .NET y gestión de soluciones empresariales.",
  home: true,
});

export default function Page() {
  return <Portfolio locale="es" />;
}
