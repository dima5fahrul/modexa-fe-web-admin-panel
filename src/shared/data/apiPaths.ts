// API paths read by more than one feature. Queries are cached by path string, so every reader must
// use these constants (never a local copy) to share one cached query.
export const CONFIG_PATH = "/api/v1/me/config";
export const PROVIDERS_PATH = "/api/v1/providers";
// The admin model catalog (the portal's equivalent is /me/models).
export const ADMIN_MODELS_PATH = "/api/v1/models";
// The budget list (Budgets & Limits page, home inventory).
export const BUDGETS_PATH = "/api/v1/budgets";
