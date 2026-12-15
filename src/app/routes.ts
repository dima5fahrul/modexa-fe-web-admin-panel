import type { Routes } from "sv-router";
import { AppLayout } from "../features/shell";
import { redirectHome, redirectNestedUnknown, requireAdmin } from "../shared/routing/guards";
import Placeholder from "./Placeholder.svelte";

// Counterpart of the prototype's <Navigate to="/" replace /> routes.
// sv-router only allows a component on a wildcard key, so the redirect lives on the group hook.
const toHome = { hooks: { beforeLoad: redirectHome }, "/": Placeholder, "*": Placeholder };

// Pages still to be ported keep an explicit Placeholder route until their own task replaces it.
// Other single-segment pages fall to the "*slug" ModulePage until then.
// The shell (AppLayout) stays in the entry bundle like in the prototype.
export const routes = {
  "/login": () => import("../features/auth/ui/LoginPage.svelte"),
  "/": {
    layout: AppLayout,
    hooks: { beforeLoad: (ctx) => { requireAdmin(); redirectNestedUnknown(ctx); } },
    "/": () => import("../features/home/ui/HomePage.svelte"),
    "/observability": () => import("../features/observability/ui/ObservabilityPage.svelte"),
    "/users": () => import("../features/users/ui/UsersPage.svelte"),
    "/organizations": () => import("../features/organizations/ui/OrganizationsPage.svelte"),
    "/prompt-repository": () => import("../features/library/ui/LibraryPage.svelte"),
    "/skills-repository": () => import("../features/library/ui/LibraryPage.svelte"),
    "/models/providers": () => import("../features/providers/ui/ProvidersPage.svelte"),
    "/models/catalog": () => import("../features/model-catalog/ui/ModelCatalogPage.svelte"),
    "/models/budgets-limits": () => import("../features/budgets/ui/BudgetsPage.svelte"),
    "/models/smart-routing": () => import("../features/smart-routing/ui/SmartRoutingPage.svelte"),
    "/settings": () => import("../features/settings/ui/SettingsPage.svelte"),
    "/mcp-gateway": () => import("../features/mcp-gateway/ui/McpGatewayPage.svelte"),
    "/models/routing-rules": toHome,
    "/models/complexity-router": toHome,
    "/models/pricing-overrides": toHome,
    "/governance": toHome, // and /governance/* through the group's wildcard
    "/plugins": toHome,
    "/adaptive-routing": toHome,
    "/webhooks": toHome,
    "/guardrails": toHome,
    "/alerting": toHome,
    // The prototype's ":slug" route. A wildcard (not "/:slug") so it stays a fallback and never outranks
    // the top-level /login. Paths with more than one segment are sent to / by the group hook.
    "*slug": () => import("../features/modules/ui/ModulePage.svelte"),
  },
} satisfies Routes;
