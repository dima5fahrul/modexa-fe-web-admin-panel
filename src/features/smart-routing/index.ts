// Public surface of the Smart Routing admin feature (P:pages/SmartRoutingGate.tsx, P:pages/SmartRoutingPage.tsx).
// Its pure rules live in shared/domain/smart.ts; the route loads ui/SmartRoutingPage.svelte (the gate) lazily.
export type { Notice } from "./application/smartRouting.svelte";
