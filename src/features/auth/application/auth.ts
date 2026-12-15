// Sign-in action used by the login page.
import { userPortalUrl } from "../../../shared/data/env";
import { session } from "../../../shared/application/session.svelte";
import { login } from "../data/authRepository";
import { signInResult, type SignInResult } from "../domain/auth";

// A customer token is dropped here and never reaches storage.
export async function signInAdmin(email: string, password: string, remember: boolean): Promise<SignInResult> {
  const { token } = await login(email, password, remember);
  const result = signInResult(token);
  if (result === "ok") session.signIn(token, remember);
  return result;
}

// User portal base URL for the refusal and register links ("" hides them).
export function portalUrl(): string {
  return userPortalUrl();
}
