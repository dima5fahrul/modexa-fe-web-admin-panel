<script lang="ts">
  // Counterpart of P:pages/ProvidersPage.tsx: add a provider, list them and act on each.
  import type { Snippet } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import { createAddProvider } from "../application/addProvider.svelte";
  import { createProviders } from "../application/providers.svelte";
  import AddFailureModal from "./AddFailureModal.svelte";
  import AddProviderForm from "./AddProviderForm.svelte";
  import EditProviderModal from "./EditProviderModal.svelte";
  import ProviderConfirm from "./ProviderConfirm.svelte";
  import ProvidersTable from "./ProvidersTable.svelte";
  import "../../../shared/ui/styles/admin.css";

  let { children }: { children?: Snippet } = $props();

  const page = createProviders();
  const form = createAddProvider(() => page.reload(), () => page.clearError());
</script>

<section class="admin-page">
  <h1>{locale.t("providers.title")}</h1>
  <p class="admin-page-sub">{locale.t("providers.subtitle")}</p>
  {#if page.error}<div class="admin-error" role="alert">{locale.feedback(page.error)}</div>{/if}

  <AddProviderForm {form} />
  <ProvidersTable {page} />
  <AddFailureModal {form} />
  <ProviderConfirm {page} />
  <EditProviderModal {page} />
</section>
{@render children?.()}
