// Actions of the admin shell (the gateway config is shared/application/meConfig): sign-out,
// reload when another tab changes the session.
import { session } from "../../../shared/application/session.svelte";
import { goTo, reloadPage } from "../../../shared/data/browser";
import { userPortalUrl } from "../../../shared/data/env";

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
