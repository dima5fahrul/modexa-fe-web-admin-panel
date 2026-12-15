// Gate of P:pages/SmartRoutingGate.tsx: the page exists only while the gateway has the Smart Routing
// module on. Reads the same cached /me/config resource as the shell (shared/application/meConfig).
import { createMeConfig } from "../../../shared/application/meConfig.svelte";

export function createSmartGate() {
  const config = createMeConfig();
  return {
    get loading() { return config.loading; },
    // Off, or the config could not be read (P: `data?.smart_routing_module` is falsy).
    get allowed() { return !config.loading && (config.data?.smart_routing_module ?? false); },
  };
}
