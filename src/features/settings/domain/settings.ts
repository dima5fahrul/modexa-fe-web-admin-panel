// Workspace settings of P:pages/SettingsPage.tsx and the fields its save sends.
export type ThemePreference = "light" | "dark" | "system";

export interface WorkspaceSettings {
  id: string;
  customer_id: string | null;
  workspace_name: string;
  timezone: string;
  date_format: string;
  theme_preference: ThemePreference;
}

export const settingsBody = (s: WorkspaceSettings) => ({
  workspace_name: s.workspace_name,
  timezone: s.timezone,
  date_format: s.date_format,
  theme_preference: s.theme_preference,
});
