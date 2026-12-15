// Route hooks. Counterpart of the prototype's RequireAuth + RequireAdmin: only a platform admin token
// may render admin pages. Token validity is still decided by the gateway.
import type { HooksContext } from "sv-router";
import { session } from "../application/session.svelte";
import { navigate } from "./router";

// Function declarations (not const) so routes.ts can reference them during the router <-> routes import cycle.
// A stored customer token is dropped first, so the next pass finds no token and /login renders (no loop).
export function requireAdmin(): void {
  if (session.isPlatformAdmin) return;
  if (session.isAuthenticated) session.signOut();
  throw navigate("/login", { replace: true });
}

// Counterpart of the prototype's <Navigate to="/" replace />.
export function redirectHome(): never {
  throw navigate("/", { replace: true });
}

// Unknown paths with more than one segment (matched by the "*slug" fallback) go to /, like the
// prototype where only ":slug" exists and everything else redirects home.
export function redirectNestedUnknown({ params }: HooksContext): void {
  if (params.slug?.includes("/")) redirectHome();
}
