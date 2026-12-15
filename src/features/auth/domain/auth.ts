// Pure rules of the admin sign-in.
import { isPlatformAdminToken } from "../../../shared/domain/session";

export type SignInResult = "ok" | "not-admin";

// Only platform admin tokens (no customer_id) may open the admin panel.
export function signInResult(token: string): SignInResult {
  return isPlatformAdminToken(token) ? "ok" : "not-admin";
}
