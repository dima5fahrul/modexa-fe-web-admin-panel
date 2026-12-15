// Route hooks. Counterpart of the prototype's RequireAuth + RequireAdmin: only a platform admin token
// may render admin pages. Token validity is still decided by the gateway.
import { session } from "../application/session.svelte";
import { navigate } from "./router";

// Function declaration (not const) so routes.ts can reference it during the router <-> routes import cycle.
// A stored customer token is dropped first, so the next pass finds no token and /login renders (no loop).
export function requireAdmin(): void {
  if (session.isPlatformAdmin) return;
  if (session.isAuthenticated) session.signOut();
  throw navigate("/login", { replace: true });
}
