<script lang="ts">
  // Counterpart of P:pages/UsersPage.tsx: invite users, list them, adjust a customer user's balance.
  import type { Snippet } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import { createBalanceDialog } from "../application/balance.svelte";
  import { createUsers } from "../application/users.svelte";
  import { formatUsd, type AdminUser } from "../domain/users";
  import BalanceModal from "./BalanceModal.svelte";
  import SimpleCrud from "./SimpleCrud.svelte";

  let { children }: { children?: Snippet } = $props();

  const users = createUsers();
  const dialog = createBalanceDialog();
  const ui = locale.ui;
</script>

{#snippet name(u: AdminUser)}{u.name}{/snippet}
{#snippet email(u: AdminUser)}{u.email}{/snippet}
{#snippet status(u: AdminUser)}{locale.label(u.status)}{/snippet}
{#snippet balance(u: AdminUser)}{u.customer_id && u.balance_usd !== undefined ? formatUsd(u.balance_usd, locale.intlLocale) : "-"}{/snippet}
{#snippet created(u: AdminUser)}{new Date(u.created_at).toLocaleString(locale.intlLocale)}{/snippet}
{#snippet actions(u: AdminUser, reload: () => Promise<void>)}
  {#if u.customer_id}
    <button type="button" class="admin-button admin-button-secondary" onclick={() => dialog.open(u, reload)}>{ui("Adjust balance")}</button>
  {/if}
{/snippet}

<SimpleCrud
  createLabel={ui("Invite user")}
  title={ui("Users")}
  description={ui("Invite users to your workspace. Activation emails are not sent automatically yet.")}
  crud={users}
  fields={[
    { name: "customer_id", label: ui("Customer ID (optional for platform admin)"), required: false },
    { name: "email", label: ui("Email"), required: true, type: "email" },
    { name: "name", label: ui("Name"), required: true },
  ]}
  columns={[
    { label: ui("Name"), cell: name },
    { label: ui("Email"), cell: email },
    { label: ui("Status"), cell: status },
    { label: ui("Balance"), cell: balance },
    { label: ui("Created"), cell: created },
  ]}
  rowActions={actions}
/>
<BalanceModal {dialog} />
{@render children?.()}
