// Sign-in action used by the login page.
import { ApiError } from "../../../shared/data/apiClient";
import { userPortalUrl } from "../../../shared/data/env";
import { session } from "../../../shared/application/session.svelte";
import { login } from "../data/authRepository";
import { signInResult, type SignInResult } from "../domain/auth";

// The API error code when there is one, otherwise the fallback text (both go through feedback()).
export function errorCode(err: unknown, fallback: string): string {
  return err instanceof ApiError ? err.code : fallback;
}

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
