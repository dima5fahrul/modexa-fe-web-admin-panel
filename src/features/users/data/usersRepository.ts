// API of the users page (P:pages/UsersPage.tsx); the list read on open goes through createApiResource.
import { apiPost } from "../../../shared/data/apiClient";

export const USERS_PATH = "/api/v1/users";
export const INVITE_PATH = `${USERS_PATH}/invite`;

export const inviteUser = (body: Record<string, string>): Promise<unknown> => apiPost(INVITE_PATH, body);

// An empty note is left out, like P's `note.trim() || undefined`.
export const adjustBalance = (id: string, amount: number, note: string): Promise<unknown> =>
  apiPost(`${USERS_PATH}/${id}/balance`, { amount_usd: amount, note: note.trim() || undefined });
