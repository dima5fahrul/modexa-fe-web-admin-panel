import type { Routes } from "sv-router";
import { requireAuth } from "../shared/routing/guards";
import Placeholder from "./Placeholder.svelte";

// Temporary routes for the foundation: the admin pages arrive in later tasks.
export const routes = {
  "/login": Placeholder,
  "/": {
    hooks: { beforeLoad: requireAuth },
    "/": Placeholder,
  },
} satisfies Routes;
