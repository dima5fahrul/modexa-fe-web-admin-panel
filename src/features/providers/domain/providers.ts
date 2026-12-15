// Pure rules of the model providers page (P:pages/ProvidersPage.tsx).
import type { UiMessage } from "../../../shared/i18n/messages";

export interface Provider {
  id: string;
  customer_id: string | null;
  name: string;
  type: string;
  base_url: string | null;
  status: string;
  online: boolean;
  created_at: string;
}

export interface ProviderForm {
  name: string;
  type: string;
  base_url: string;
  api_key: string;
}

export const PROVIDER_TYPES = ["openai", "anthropic", "google", "aws_bedrock", "custom_openai_compatible"];

// Backend connection-test codes (provider_diagnose.go) to plain sentences.
export const CONNECTION_ERRORS: Record<string, UiMessage> = {
  PROVIDER_BASE_URL_UNREACHABLE: "Base URL could not be reached. Check it for typos and make sure the server is online.",
  PROVIDER_BASE_URL_INVALID: "Base URL is not a valid API address for this Type. Check the Base URL and its path (it usually ends in /v1).",
  PROVIDER_API_KEY_INVALID: "API key was rejected by the provider. Check that it is correct, still active, and belongs to this provider.",
  PROVIDER_TYPE_MISMATCH_ANTHROPIC: "Base URL and API key work as Anthropic, not as the selected Type. Change Type to Anthropic.",
  PROVIDER_TYPE_MISMATCH_GOOGLE: "Base URL and API key work as Google, not as the selected Type. Change Type to Google.",
  PROVIDER_TYPE_MISMATCH_OPENAI: "Base URL and API key work as an OpenAI compatible API, not as the selected Type. Change Type to OpenAI compatible.",
  PROVIDER_UPSTREAM_ERROR: "The provider returned an error or is rate limiting. Try again in a moment.",
  PROVIDER_TEST_UNSUPPORTED: "This provider type has no connection test yet, so it cannot be added.",
  PROVIDER_INVALID_BODY: "Fill in every field: Name, Type, Base URL and API key.",
  PROVIDER_CONNECTION_FAILED: "Connection test failed. Check the Base URL, API key and Type.",
};

// The sentence for a connection-test code, or null when the code is not one of them.
export function connectionMessage(code: string): UiMessage | null {
  return Object.hasOwn(CONNECTION_ERRORS, code) ? CONNECTION_ERRORS[code] : null;
}

// The PATCH body of the edit dialog: only what changed, and an emptied Base URL is left as it was.
export function editBody(provider: Provider, name: string, baseURL: string): { name?: string; base_url?: string } {
  const body: { name?: string; base_url?: string } = {};
  if (name !== provider.name) body.name = name;
  if (baseURL !== (provider.base_url ?? "") && baseURL !== "") body.base_url = baseURL;
  return body;
}
