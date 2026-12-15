// The add form of P:pages/ProvidersPage.tsx: fields, the connection test and the create call.
// Any field change clears the last test result.
import { ApiError } from "../../../shared/data/apiClient";
import { locale } from "../../../shared/i18n/locale.svelte";
import { createProvider, testConnection } from "../data/providersRepository";
import { connectionMessage, PROVIDER_TYPES } from "../domain/providers";

type Failure = { code: string };

// Messages are worded at render time, so switching language updates an open message.
export function describeFailure({ code }: Failure): string {
  const message = connectionMessage(code);
  return message ? locale.ui(message) : code ? locale.feedback(code) : locale.t("common.error.generic");
}

const toFailure = (err: unknown): Failure => ({ code: err instanceof ApiError ? err.code : "" });

export function createAddProvider(onCreated: () => Promise<void>, beforeCreate: () => void) {
  let name = $state("");
  let type = $state(PROVIDER_TYPES[0]);
  let baseURL = $state("");
  let apiKey = $state("");
  let creating = $state(false);
  let testing = $state(false);
  let testResult = $state<"ok" | Failure | null>(null);
  let failure = $state<Failure | null>(null);

  return {
    get name() { return name; },
    set name(v: string) { name = v; testResult = null; },
    get type() { return type; },
    set type(v: string) { type = v; testResult = null; },
    get baseURL() { return baseURL; },
    set baseURL(v: string) { baseURL = v; testResult = null; },
    get apiKey() { return apiKey; },
    set apiKey(v: string) { apiKey = v; testResult = null; },
    get creating() { return creating; },
    get testing() { return testing; },
    get testResult() { return testResult; },
    get failure() { return failure; },
    closeFailure() { failure = null; },
    async test() {
      if (!baseURL || !apiKey) return;
      testing = true;
      testResult = null;
      try {
        await testConnection({ name: name || "connection-test", type, base_url: baseURL, api_key: apiKey });
        testResult = "ok";
      } catch (err) {
        testResult = toFailure(err);
      } finally {
        testing = false;
      }
    },
    async create() {
      beforeCreate();
      creating = true;
      try {
        await createProvider({ name, type, base_url: baseURL, api_key: apiKey });
        name = "";
        baseURL = "";
        apiKey = "";
        testResult = null;
        await onCreated();
      } catch (err) {
        failure = toFailure(err);
      } finally {
        creating = false;
      }
    },
  };
}

export type AddProviderState = ReturnType<typeof createAddProvider>;
