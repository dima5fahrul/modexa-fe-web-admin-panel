// API of the model providers page (P:pages/ProvidersPage.tsx); the list is read through createApiResource.
import { apiDelete, apiGet, apiPatch, apiPost } from "../../../shared/data/apiClient";
import { PROVIDERS_PATH } from "../../../shared/data/apiPaths";
import type { ProviderForm } from "../domain/providers";

export { PROVIDERS_PATH };

export const testConnection = (body: ProviderForm): Promise<unknown> => apiPost(`${PROVIDERS_PATH}/test-connection`, body);
// The backend tests the connection again and stores the provider only when it passes.
export const createProvider = (body: ProviderForm): Promise<unknown> => apiPost(PROVIDERS_PATH, body);
export const updateProvider = (id: string, body: Record<string, unknown>): Promise<unknown> => apiPatch(`${PROVIDERS_PATH}/${id}`, body);
export const deleteProvider = (id: string): Promise<unknown> => apiDelete(`${PROVIDERS_PATH}/${id}`);
export const fetchApiKey = (id: string): Promise<{ api_key: string }> => apiGet<{ api_key: string }>(`${PROVIDERS_PATH}/${id}/api-key`);
