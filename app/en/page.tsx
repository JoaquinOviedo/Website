import { Portfolio } from "@/components/Portfolio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  locale: "en",
  paths: { es: "/es", en: "/en" },
  title: "Joaquín Oviedo · Software Developer",
  description: "Joaquín Oviedo's portfolio: Power Platform, .NET development, and enterprise application delivery.",
  home: true,
});

export default function Page() {
  return <Portfolio locale="en" />;
}
