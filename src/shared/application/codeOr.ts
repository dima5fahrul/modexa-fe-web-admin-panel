// An ApiError's code (shown through feedback()), or the given sentence.
import { ApiError } from "../data/apiClient";

export const codeOr = (err: unknown, fallback: () => string): string => (err instanceof ApiError ? err.code : fallback());
