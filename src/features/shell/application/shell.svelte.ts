// Data and actions of the admin shell: the gateway config (shared, cached resource), sign-out,
// reload when another tab changes the session.
import { createApiResource, type ApiResource } from "../../../shared/application/resource.svelte";
import { session } from "../../../shared/application/session.svelte";
import { goTo, reloadPage } from "../../../shared/data/browser";
import { CONFIG_PATH } from "../../../shared/data/apiPaths";
import { userPortalUrl } from "../../../shared/data/env";
import type { MeConfig } from "../../../shared/domain/me";

// Call during component init (the resource lives as long as the component).
export function createShellConfig(): ApiResource<MeConfig> {
  return createApiResource<MeConfig>(() => CONFIG_PATH);
}

// "Open user dashboard (preview)" target, "" (link hidden) when VITE_USER_PORTAL_URL is unset.
export function userDashboardUrl(): string {
  return userPortalUrl();
}

export function signOut(): void {
  session.signOut();
  goTo(`${import.meta.env.BASE_URL}login`);
}

// Another tab signed in or out: reload so no other account's data stays on screen.
export function reloadWhenSessionChangesElsewhere(): () => void {
  return session.watchElsewhere(reloadPage);
}
