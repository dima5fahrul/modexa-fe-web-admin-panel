import type { UiMessage } from "../../../shared/i18n/messages";

// Navigation and page headings share the same localized vocabulary.
export interface ModuleInfo {
  slug: string;
  title: UiMessage;
  description: UiMessage;
  phase: string;
}

export const modules: ModuleInfo[] = [
  {
    slug: "observability",
    title: "Observability",
    description:
      "Monitor usage and performance.",
    phase: "Fase 2",
  },
  {
    slug: "models",
    title: "Models",
    description:
      "Create, edit, and organize models.",
    phase: "Fase 1 sampai Fase 4",
  },
  {
    slug: "mcp-gateway",
    title: "MCP Gateway",
    description:
      "Manage MCP servers and combine their tools in a virtual MCP.",
    phase: "Fase 6",
  },
  {
    slug: "plugins",
    title: "Plugins",
    description:
      "Manage the plugin registry. Plugin execution is not available yet.",
    phase: "Fase 5",
  },
  {
    slug: "alerting",
    title: "Alerts",
    description:
      "Monitor usage limits and errors. Rules are evaluated hourly.",
    phase: "Fase 3",
  },
  {
    slug: "governance",
    title: "Governance",
    description:
      "Manage workspace access.",
    phase: "Fase 1 sampai Fase 5",
  },
  {
    slug: "guardrails",
    title: "Content Guardrails",
    description:
      "Block or flag content before it reaches a model.",
    phase: "Fase 5",
  },
  {
    slug: "webhooks",
    title: "Webhooks",
    description:
      "Manage webhook notifications and delivery history. Failed deliveries retry automatically.",
    phase: "Fase 6",
  },
  {
    slug: "edge-control",
    title: "Edge Control",
    description:
      "Manage devices and access approvals.",
    phase: "Fase 6, cakupan belum final",
  },
  {
    slug: "cluster-config",
    title: "Cluster Configuration",
    description:
      "Configure multi node deployments.",
    phase: "Pasca Fase 6",
  },
  {
    slug: "adaptive-routing",
    title: "Adaptive Routing",
    description:
      "Route requests based on provider performance.",
    phase: "Pasca Fase 6",
  },
  {
    slug: "prompt-repository",
    title: "Prompt Library",
    description:
      "Manage prompts and their version history.",
    phase: "Fase 5",
  },
  {
    slug: "skills-repository",
    title: "Skill Library",
    description:
      "Manage skill definitions and links to virtual keys or projects.",
    phase: "Fase 5",
  },
  {
    slug: "organizations",
    title: "Companies",
    description: "Company accounts and their balances.",
    phase: "Fase 5",
  },
  {
    slug: "users",
    title: "Users",
    description:
      "Manage workspace access.",
    phase: "Fase 5",
  },
  {
    slug: "settings",
    title: "Settings",
    description:
      "Manage workspace preferences.",
    phase: "Fase 3",
  },
];

export function moduleFor(slug: string): ModuleInfo | undefined {
  return modules.find((m) => m.slug === slug);
}
