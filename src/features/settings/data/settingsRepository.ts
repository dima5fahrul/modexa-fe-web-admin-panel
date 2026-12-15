// API of P:pages/SettingsPage.tsx; the read on open goes through createApiResource.
import { apiPatch } from "../../../shared/data/apiClient";
import { settingsBody, type WorkspaceSettings } from "../domain/settings";

export const SETTINGS_PATH = "/api/v1/settings";

export const saveSettings = (s: WorkspaceSettings): Promise<WorkspaceSettings> => apiPatch(SETTINGS_PATH, settingsBody(s));
