// Mutations of the companies page (P:pages/OrganizationsPage.tsx); the list read goes through createApiResource.
import { apiPatch, apiPost } from "../../../shared/data/apiClient";
import type { OrgInfo } from "../../../shared/domain/org";

const ORGS_PATH = "/api/v1/organizations";

export const adjustOrgBalance = (id: string, amount: number, reference: string, note: string): Promise<unknown> =>
  apiPost(`${ORGS_PATH}/${id}/balance`, { amount_usd: amount, reference: reference.trim(), note: note.trim() });

export const setOrgStatus = (id: string, status: OrgInfo["status"]): Promise<unknown> => apiPatch(`${ORGS_PATH}/${id}`, { status });
