import type { Fixtures } from './mockApi.ts'

// Base for admin cases: the platform admin's profile and a config with the Smart Routing module on.
// Page fixtures are added by each page's task.
export const adminBase: Fixtures = {
  'GET /api/v1/me/profile': { id: 'usr_admin', email: 'admin@modexa.test', name: 'Ayu Admin', customer_id: null, customer_name: null, is_platform_admin: true, organization: null },
  'GET /api/v1/me/config': { gateway_base_url: 'https://gateway.modexa.test', smart_routing_module: true, smart_routing: false },
}
