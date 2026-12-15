// Build-time configuration read from Vite env variables.

// Base URL of the user portal (VITE_USER_PORTAL_URL) without trailing slashes, or "" when unset.
export function userPortalUrl(): string {
  return (import.meta.env.VITE_USER_PORTAL_URL ?? "").replace(/\/+$/, "");
}
