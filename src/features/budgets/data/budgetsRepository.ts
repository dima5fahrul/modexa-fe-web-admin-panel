// API of the budgets page (P:pages/BudgetsPage.tsx); reads on open go through createApiResource.
import { apiDelete, apiPost } from "../../../shared/data/apiClient";
import { BUDGETS_PATH } from "../../../shared/data/apiPaths";

export { BUDGETS_PATH };
export const SCOPE_OPTIONS_PATH = `${BUDGETS_PATH}/scope-options`;
export const usagePath = (id: string): string => `${BUDGETS_PATH}/${id}/usage`;

// True for a path built by usagePath().
export const isUsagePath = (path: string): boolean => path.startsWith(`${BUDGETS_PATH}/`) && path.endsWith("/usage");

export interface NewBudget { scope_type: string; target_ids: string[]; limit_type: string; limit_input: string; period: string }

export const createBudget = (body: NewBudget): Promise<unknown> => apiPost(BUDGETS_PATH, body);
export const deleteBudget = (id: string): Promise<unknown> => apiDelete(`${BUDGETS_PATH}/${id}`);
