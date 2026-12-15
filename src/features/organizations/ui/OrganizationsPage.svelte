<script lang="ts">
  // Counterpart of P:pages/OrganizationsPage.tsx: company accounts, suspension, and bulk purchases paid outside the app.
  import type { Snippet } from "svelte";
  import { formatUsd } from "../../users";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import Async from "../../../shared/ui/Async.svelte";
  import ConfirmDialog from "../../../shared/ui/ConfirmDialog.svelte";
  import { createOrganizations } from "../application/organizations.svelte";
  import OrgBalanceModal from "./OrgBalanceModal.svelte";
  import "../../../shared/ui/styles/admin.css";

  let { children }: { children?: Snippet } = $props();

  const page = createOrganizations();
  const ui = locale.ui;
  const usd = (v: number) => formatUsd(v, locale.intlLocale);
  const active = $derived(page.toggling?.status === "active");
</script>

<section class="admin-page">
  <header class="admin-section-heading">
    <div><h1>{ui("Companies")}</h1><p>{ui("Company accounts, their balance and status.")}</p></div>
  </header>
  {#if page.actionError}<div class="admin-error" role="alert">{locale.feedback(page.actionError)}</div>{/if}
  <Async loading={page.orgs.loading && !page.orgs.data} error={page.orgs.error} onRetry={page.orgs.reload} skeleton="table" empty={page.total === 0} emptyText={ui("No companies have registered yet.")}>
    <div class="admin-table-scroll">
      <table class="admin-table">
        <thead><tr><th>{ui("Company")}</th><th>{ui("Person in charge")}</th><th>{ui("Balance")}</th><th>{ui("Total spent")}</th><th>{ui("Active keys")}</th><th>{ui("Status")}</th><th>{ui("Actions")}</th></tr></thead>
        <tbody>
          {#each page.items as o (o.id)}
            <tr>
              <td><strong>{o.name}</strong><br /><small>{o.address}</small></td>
              <td>{o.pic_name}<br /><small>{o.owner_email}<br />{o.pic_phone}</small></td>
              <td>{usd(o.balance_usd)}</td>
              <td>{usd(o.spent_usd)}</td>
              <td>{o.active_keys}</td>
              <td><span class="admin-badge {o.status === 'active' ? 'admin-badge-active' : 'admin-badge-disabled'}">{o.status === "active" ? ui("Active") : ui("Suspended")}</span></td>
              <td>
                <div class="admin-row-actions">
                  <button type="button" class="admin-button admin-button-secondary" onclick={() => page.openBalance(o)}>{ui("Adjust balance")}</button><button type="button" class="admin-button admin-button-danger" onclick={() => page.askToggle(o)}>{o.status === "active" ? ui("Suspend") : ui("Reactivate")}</button>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    {#if page.hasPages}
      <div class="admin-modal-actions">
        <button type="button" class="admin-button admin-button-secondary" disabled={page.isFirst} onclick={page.prev}>{ui("Previous page")}</button>
        <button type="button" class="admin-button admin-button-secondary" disabled={page.isLast} onclick={page.next}>{ui("Next")}</button>
      </div>
    {/if}
  </Async>
  <OrgBalanceModal {page} />
  <ConfirmDialog open={page.toggling !== null} danger={active} busy={page.busy}
    title={active ? ui("Suspend this company?") : ui("Reactivate this company?")}
    message={page.toggling ? (active ? ui("All company keys of {name} stop working until it is reactivated.", { name: page.toggling.name }) : ui("The company keys of {name} work again.", { name: page.toggling.name })) : ""}
    confirmLabel={active ? ui("Suspend") : ui("Reactivate")} onConfirm={() => void page.toggle()} onCancel={page.cancelToggle} />
</section>
{@render children?.()}
