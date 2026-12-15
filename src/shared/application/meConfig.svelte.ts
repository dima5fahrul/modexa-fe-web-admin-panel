// The gateway config (/api/v1/me/config) as one cached resource, read by the shell (Smart Routing
// menu) and the Smart Routing gate: both share the same path, so the same query and cache entry.
import { CONFIG_PATH } from "../data/apiPaths";
import type { MeConfig } from "../domain/me";
import { createApiResource, type ApiResource } from "./resource.svelte";

// Call during component init (the resource lives as long as the component).
export function createMeConfig(): ApiResource<MeConfig> {
  return createApiResource<MeConfig>(() => CONFIG_PATH);
}
