// API of the Smart Routing admin page (P:pages/SmartRoutingPage.tsx); reads on open go through createApiResource.
import { apiDelete, apiPatch, apiPost } from "../../../shared/data/apiClient";
import { ADMIN_MODELS_PATH, PROVIDERS_PATH } from "../../../shared/data/apiPaths";
import type { SmartSettings } from "../../../shared/domain/smart";

export { ADMIN_MODELS_PATH, PROVIDERS_PATH };
const BASE = "/api/v1/smart-routing";
export const OVERVIEW_PATH = `${BASE}/`;
export const PHRASES_PATH = `${BASE}/phrases`;

export interface Provider { id: string; name: string; status: string; customer_id: string | null }
export interface CatalogModel { id: string; provider_id: string; external_model_id: string; display_name: string; status: string }
export interface SettingsResult { settings: SmartSettings; reindex: { ran: boolean; count: number; error: string } }
export interface TestResult { tier_name: string; method: string; confidence: number; latency_ms: number }
export interface TierBody { name: string; rank: number; description: string }
export interface ClassBody { name: string; description: string; is_default: boolean; entries: { tier_id: string; model_id: string }[] }
export type ItemKind = "tier" | "class" | "phrase";

const BASES: Record<ItemKind, string> = { tier: "tiers", class: "classes", phrase: "phrases" };

export const saveSettings = (form: SmartSettings): Promise<SettingsResult> => apiPatch(`${BASE}/settings`, form);
export const reindex = (): Promise<{ count: number }> => apiPost(`${BASE}/reindex`);
export const deleteItem = (kind: ItemKind, id: string): Promise<unknown> => apiDelete(`${BASE}/${BASES[kind]}/${id}`);
export const saveTier = (id: string | null, body: TierBody): Promise<unknown> =>
  id ? apiPatch(`${BASE}/tiers/${id}`, body) : apiPost(`${BASE}/tiers`, body);
export const saveClass = (id: string | null, body: ClassBody): Promise<unknown> =>
  id ? apiPatch(`${BASE}/classes/${id}`, body) : apiPost(`${BASE}/classes`, body);
export const makeDefaultClass = (id: string): Promise<unknown> => apiPost(`${BASE}/classes/${id}/default`);
export const addPhrase = (body: { tier_id: string; phrase_text: string }): Promise<{ warning: string }> => apiPost(PHRASES_PATH, body);
export const testPrompt = (text: string): Promise<TestResult> => apiPost(`${BASE}/test`, { text });
