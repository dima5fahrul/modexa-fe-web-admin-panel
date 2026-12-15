import type { Routes } from "sv-router";
import { AppLayout } from "../features/shell";
import { requireAdmin } from "../shared/routing/guards";
import Placeholder from "./Placeholder.svelte";

// Temporary routes: the admin pages arrive in later tasks. Every signed-in path renders the shell
// with a placeholder until then. The shell (AppLayout) stays in the entry bundle like in the prototype.
export const routes = {
  "/login": () => import("../features/auth/ui/LoginPage.svelte"),
  "/": {
    layout: AppLayout,
    hooks: { beforeLoad: requireAdmin },
    "/": Placeholder,
    "*": Placeholder,
  },
} satisfies Routes;
