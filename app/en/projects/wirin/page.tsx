import { CaseStudy } from "@/components/CaseStudy";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  locale: "en",
  paths: { es: "/es/proyectos/wirin", en: "/en/projects/wirin" },
  title: "WIRIN — Case study",
  description: "Bibliographic accessibility system built with .NET 8 and Angular 17 and deployed on Azure. The team is validating it with the UNLaM library.",
});

export default function Page() {
  return <CaseStudy locale="en" slug="wirin" />;
}
