export type Locale = "es" | "en";
export type ProjectType = "professional" | "academic" | "personal";

export type Localized<T> = Record<Locale, T>;

export interface ProjectLink {
  label: string;
  url: string;
}

export type AiTool = "chatgpt" | "claude";

export interface ProjectStatusUpdate {
  date: string;
  dateLabel: Localized<string>;
  summary: Localized<string>;
  progress: Localized<string[]>;
  next: Localized<string>;
  aiTools?: AiTool[];
}

export interface Project {
  slug: string;
  path: Localized<string>;
  featured: boolean;
  caseStudy?: boolean;
  prototype?: boolean;
  type: ProjectType;
  group?: "personal-management" | "simulator";
  title: string;
  summary: Localized<string>;
  problem: Localized<string>;
  solution: Localized<string>;
  role: Localized<string>;
  features: Localized<string[]>;
  technologies: string[];
  image?: string;
  imageDescription?: Localized<string>;
  imageCredit?: ProjectLink;
  logo?: string;
  logoDark?: string;
  demo?: string;
  repositories?: ProjectLink[];
  status: Localized<string>;
  statusUpdate?: ProjectStatusUpdate;
  year?: string;
  learnings: Localized<string>;
  aiAssisted?: boolean | "throughout";
  aiContribution?: Localized<string>;
}
