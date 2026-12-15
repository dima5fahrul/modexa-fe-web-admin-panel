<script lang="ts">
  // Counterpart of P:pages/SmartRoutingPage.tsx: settings, tiers, classes, reference phrases and
  // "Try a prompt", with the tier, class and delete dialogs.
  import { locale } from "../../../shared/i18n/locale.svelte";
  import SkeletonPage from "../../../shared/ui/SkeletonPage.svelte";
  import { createSmartEditors } from "../application/smartEditors.svelte";
  import { createSmartRouting } from "../application/smartRouting.svelte";
  import ClassesPanel from "./ClassesPanel.svelte";
  import ClassModal from "./ClassModal.svelte";
  import DeleteConfirm from "./DeleteConfirm.svelte";
  import PhrasesPanel from "./PhrasesPanel.svelte";
  import SettingsPanel from "./SettingsPanel.svelte";
  import TestPanel from "./TestPanel.svelte";
  import TierModal from "./TierModal.svelte";
  import TiersPanel from "./TiersPanel.svelte";
  import "../../../shared/ui/styles/admin.css";
  import "../../../shared/ui/styles/smart.css";

  const page = createSmartRouting();
  const ed = createSmartEditors(page);
  const ui = locale.ui;
</script>

<section class="admin-page">
  <h1>{ui("Smart Routing")}</h1>
  {#if !page.data || !page.form}
    {#if page.error}<div class="admin-error" role="alert">{locale.feedback(page.error)}</div>{:else}<SkeletonPage kind="list" />{/if}
  {:else}
    {@const data = page.data}
    <p class="admin-page-sub">{ui("Users call the model auto with a Smart key. Each request is rated and sent to the model of the matching tier, only among the models you allow.")}</p>
    {#if page.error}<div class="admin-error" role="alert">{locale.feedback(page.error)}</div>{/if}
    {#if page.notice}<div class="smart-notice{page.notice.kind === 'warn' ? ' warn' : ''}" role="status">{page.notice.text}</div>{/if}

    <SettingsPanel {page} form={page.form} {data} />
    <TiersPanel {ed} {data} />
    <ClassesPanel {ed} {data} />
    <PhrasesPanel {page} {ed} {data} />
    <TestPanel {ed} />
    <TierModal {ed} />
    <ClassModal {ed} {data} />
    <DeleteConfirm {ed} />
  {/if}
</section>
