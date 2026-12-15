import type { Routes } from "sv-router";
import { requireAdmin } from "../shared/routing/guards";
import Placeholder from "./Placeholder.svelte";

// Temporary routes for the foundation: the admin pages arrive in later tasks.
export const routes = {
  "/login": () => import("../features/auth/ui/LoginPage.svelte"),
  "/": {
    hooks: { beforeLoad: requireAdmin },
    "/": Placeholder,
  },
} satisfies Routes;
