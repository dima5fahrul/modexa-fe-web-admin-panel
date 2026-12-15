// Gate of P:pages/SmartRoutingGate.tsx: the page exists only while the gateway has the Smart Routing
// module on. Reads the same cached /me/config query as the shell.
import { createApiResource } from "../../../shared/application/resource.svelte";
import { CONFIG_PATH } from "../../../shared/data/apiPaths";
import type { MeConfig } from "../../../shared/domain/me";

export function createSmartGate() {
  const config = createApiResource<MeConfig>(() => CONFIG_PATH);
  return {
    get loading() { return config.loading; },
    // Off, or the config could not be read (P: `data?.smart_routing_module` is falsy).
    get allowed() { return !config.loading && (config.data?.smart_routing_module ?? false); },
  };
}
