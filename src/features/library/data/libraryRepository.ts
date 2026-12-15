// API of the prompt and skill libraries (P:components/LibraryManager.tsx). The list and the customers
// read on open go through createApiResource; these are the handler calls.
import { apiDelete, apiGet, apiPatch, apiPost } from "../../../shared/data/apiClient";
import type { LibraryItem, LibraryKind, LibraryMeta, PromptVersion } from "../domain/library";

export const libraryPath = (kind: LibraryKind): string => `/api/v1/${kind}`;
export const CUSTOMERS_PATH = "/api/v1/customers";

export const getVersions = async (kind: LibraryKind, id: string): Promise<PromptVersion[]> =>
  (await apiGet<PromptVersion[] | null>(`${libraryPath(kind)}/${id}/versions`)) ?? [];

export const createItem = (kind: LibraryKind, body: LibraryMeta & { content: string; customer_id: string | null }): Promise<unknown> =>
  apiPost(libraryPath(kind), body);

export const updateItem = (kind: LibraryKind, id: string, meta: LibraryMeta): Promise<unknown> =>
  apiPatch(`${libraryPath(kind)}/${id}`, meta);

export const addVersion = (kind: LibraryKind, id: string, content: string): Promise<unknown> =>
  apiPost(`${libraryPath(kind)}/${id}/versions`, { content });

export const deleteItem = (kind: LibraryKind, id: string): Promise<unknown> => apiDelete(`${libraryPath(kind)}/${id}`);

export const setItemStatus = (kind: LibraryKind, id: string, status: LibraryItem["status"]): Promise<unknown> =>
  apiPatch(`${libraryPath(kind)}/${id}/status`, { status });
