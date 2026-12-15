// Route hooks. Counterpart of the prototype's RequireAuth: no token means no point rendering a page
// that will just 401 on its first fetch. Token validity is still decided by the gateway.
// Temporary: replaced in Task 3.
import { session } from "../application/session.svelte";
import { navigate } from "./router";

// Function declaration (not const) so routes.ts can reference it during the router <-> routes import cycle.
export function requireAuth(): void {
  if (!session.isAuthenticated) throw navigate("/login", { replace: true });
}
