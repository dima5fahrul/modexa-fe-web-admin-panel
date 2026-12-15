// API of the model catalog page (P:pages/ModelCatalogPage.tsx); both lists are read through createApiResource.
import { apiPatch, apiPost } from "../../../shared/data/apiClient";
import { ADMIN_MODELS_PATH, PROVIDERS_PATH } from "../../../shared/data/apiPaths";

export { ADMIN_MODELS_PATH, PROVIDERS_PATH };

export interface CatalogProvider { id: string; name: string }
export interface Model {
  id: string;
  provider_id: string;
  external_model_id: string;
  display_name: string;
  context_window: number | null;
  input_price_per_1m_tokens: number | null;
  output_price_per_1m_tokens: number | null;
  status: string;
}
export interface SyncResult {
  providers: { provider_id: string; synced: number; status: string; detail?: string }[];
}

export const syncModels = (): Promise<SyncResult> => apiPost<SyncResult>(`${ADMIN_MODELS_PATH}/sync`);
export const updateModel = (id: string, body: Record<string, unknown>): Promise<unknown> => apiPatch(`${ADMIN_MODELS_PATH}/${id}`, body);
