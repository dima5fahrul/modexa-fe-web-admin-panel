// Admin menu, the admin branch of P:layout/AppLayout.tsx (NAV_GROUPS, ICONS, SUBMODULE_LINKS,
// DISABLED_PATHS, isPathDisabled, pageName). Pure: no state, no I/O.
import type { TranslationKey } from "../../shared/i18n/i18n";
import type { UiMessage } from "../../shared/i18n/messages";
import type { IconName } from "../../shared/ui/icons";
import { modules } from "../modules";

// Menus hidden for now (owner decision 2026-11-17). Hidden means no menu entry and no route; the gateway
// switches the same modules off with FEATURE_* (gateway config.Features). Re-enable both together.
// "/models/smart-routing" is hidden until the gateway reports the module on (GET /api/v1/me/config, FEATURE_SMART_ROUTING),
// so the menu, the route and the backend stay in sync; see isPathDisabled.
export const DISABLED_PATHS = ["/models/routing-rules", "/models/complexity-router", "/models/smart-routing", "/models/pricing-overrides", "/plugins", "/adaptive-routing", "/governance", "/guardrails", "/alerting", "/webhooks"];

export function isPathDisabled(path: string, smartModule: boolean): boolean {
  if (path === "/models/smart-routing") return !smartModule;
  return DISABLED_PATHS.includes(path);
}

export interface SubLink { to: string; label: UiMessage }

export const SUBMODULE_LINKS: Record<string, SubLink[]> = {
  models: [
    { to: "/models/providers", label: "Model Providers" },
    { to: "/models/catalog", label: "Model Catalog" },
    { to: "/models/budgets-limits", label: "Budgets and Limits" },
    { to: "/models/routing-rules", label: "Routing Rules" },
    { to: "/models/smart-routing", label: "Smart Routing" },
    { to: "/models/pricing-overrides", label: "Pricing Overrides" },
  ],
  governance: [
    { to: "/governance/virtual-keys", label: "Virtual Keys" },
    { to: "/governance/customers", label: "Customers" },
    { to: "/governance/business-units", label: "Business Units" },
    { to: "/governance/teams", label: "Teams" },
    { to: "/governance/projects", label: "Projects" },
    { to: "/governance/users", label: "Users" },
    { to: "/governance/roles", label: "Roles and Permissions" },
    { to: "/governance/access-profiles", label: "Access Profiles" },
    { to: "/governance/audit-logs", label: "Audit Logs" },
    { to: "/governance/billing", label: "Billing" },
  ],
};

export const NAV_GROUPS: { title: TranslationKey; items: string[] }[] = [
  { title: "nav.section.workspace", items: ["home", "observability", "users", "organizations"] },
  { title: "nav.section.platform", items: ["models", "mcp-gateway", "plugins"] },
  { title: "nav.section.resources", items: ["prompt-repository", "skills-repository"] },
  { title: "nav.section.governance", items: ["governance", "guardrails", "alerting", "webhooks"] },
  { title: "nav.section.settings", items: ["settings"] },
  { title: "nav.section.roadmap", items: ["edge-control", "cluster-config", "adaptive-routing"] },
];

export const ICONS: Record<string, IconName> = {
  home: "home",
  observability: "activity",
  models: "layers",
  "mcp-gateway": "network",
  plugins: "puzzle",
  "prompt-repository": "fileText",
  "skills-repository": "sparkles",
  governance: "shield",
  users: "shieldCheck",
  organizations: "boxes",
  guardrails: "shieldCheck",
  alerting: "bell",
  webhooks: "webhook",
  settings: "settings",
  "edge-control": "cpu",
  "cluster-config": "boxes",
  "adaptive-routing": "route",
};

export interface AdminNavItem {
  slug: string;
  /** "home" is shown as t("nav.overview"), the rest through ui(). */
  title: UiMessage | "home";
  icon: IconName;
  to: string;
  /** Submenu (already filtered), null for a plain link. */
  sublinks: SubLink[] | null;
}
export interface AdminNavGroup { title: TranslationKey; items: AdminNavItem[] }

export function adminNav(smartModule: boolean): AdminNavGroup[] {
  return NAV_GROUPS.map((group) => ({
    title: group.title,
    items: group.items
      .filter((slug) => !DISABLED_PATHS.includes(`/${slug}`))
      .flatMap((slug): AdminNavItem[] => {
        const module = modules.find((m) => m.slug === slug);
        if (!module && slug !== "home") return [];
        const subLinks = SUBMODULE_LINKS[slug];
        return [{
          slug,
          title: module ? module.title : "home",
          icon: ICONS[slug] ?? "layers",
          to: slug === "home" ? "/" : `/${slug}`,
          sublinks: subLinks ? subLinks.filter((item) => !isPathDisabled(item.to, smartModule)) : null,
        }];
      }),
  })).filter((group) => group.items.length > 0);
}

// Without a stored choice, a section is open while one of its pages is shown.
export function defaultExpanded(slug: string, pathname: string): boolean {
  return pathname.startsWith(`/${slug}/`);
}

export function pageNameFor(pathname: string): { key: "nav.overview" | "nav.workspace" } | { label: UiMessage } {
  if (pathname === "/") return { key: "nav.overview" };
  const sub = Object.values(SUBMODULE_LINKS).flat().find((item) => item.to === pathname);
  if (sub) return { label: sub.label };
  const module = modules.find((item) => pathname === `/${item.slug}` || pathname.startsWith(`/${item.slug}/`));
  if (module) return { label: module.title };
  return { key: "nav.workspace" };
}
